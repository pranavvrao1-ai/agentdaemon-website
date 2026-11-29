-- =============================================================================
-- AgentDaemon Chat & Live Support – Supabase Database Schema
-- =============================================================================
-- Run this migration in your Supabase SQL editor to bootstrap all tables,
-- indexes, RLS policies, and realtime configuration.
-- =============================================================================

-- -------------------------------------------------------
-- 0. Extensions
-- -------------------------------------------------------
create extension if not exists "pgcrypto"; -- gen_random_uuid()

-- -------------------------------------------------------
-- 1. PROFILES
-- -------------------------------------------------------
create table if not exists public.profiles (
  id           uuid primary key references auth.users on delete cascade,
  name         text not null,
  email        text not null,
  role         text not null check (role in ('admin', 'agent')),
  display_name text,
  created_at   timestamptz not null default now()
);

create index idx_profiles_role on public.profiles (role);

-- -------------------------------------------------------
-- 2. CONVERSATIONS
-- -------------------------------------------------------
create table if not exists public.conversations (
  id               uuid primary key default gen_random_uuid(),
  visitor_id       text,
  visitor_name     text,
  visitor_email    text,
  status           text not null default 'active'
                     check (status in ('active', 'waiting', 'assigned', 'resolved')),
  mode             text not null default 'ai'
                     check (mode in ('ai', 'waiting_human', 'human')),
  assigned_admin_id uuid references public.profiles (id) on delete set null,
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now(),
  resolved_at      timestamptz,
  metadata         jsonb default '{}'::jsonb
);

create index idx_conversations_status on public.conversations (status);
create index idx_conversations_mode on public.conversations (mode);
create index idx_conversations_assigned on public.conversations (assigned_admin_id);
create index idx_conversations_created on public.conversations (created_at desc);
create index idx_conversations_visitor on public.conversations (visitor_id);

-- -------------------------------------------------------
-- 3. MESSAGES
-- -------------------------------------------------------
create table if not exists public.messages (
  id               uuid primary key default gen_random_uuid(),
  conversation_id  uuid not null references public.conversations (id) on delete cascade,
  sender_type      text not null check (sender_type in ('visitor', 'ai', 'admin')),
  sender_id        text,
  sender_name      text,
  content          text not null,
  created_at       timestamptz not null default now(),
  read_at          timestamptz
);

create index idx_messages_conversation on public.messages (conversation_id, created_at);
create index idx_messages_sender on public.messages (sender_type);

-- -------------------------------------------------------
-- 4. VISITOR SESSIONS
-- -------------------------------------------------------
create table if not exists public.visitor_sessions (
  id               uuid primary key default gen_random_uuid(),
  conversation_id  uuid not null references public.conversations (id) on delete cascade,
  session_token    text unique not null,
  visitor_name     text,
  visitor_email    text,
  created_at       timestamptz not null default now(),
  last_seen_at     timestamptz not null default now(),
  metadata         jsonb default '{}'::jsonb
);

create index idx_visitor_sessions_token on public.visitor_sessions (session_token);
create index idx_visitor_sessions_conversation on public.visitor_sessions (conversation_id);

-- -------------------------------------------------------
-- 5. INTERNAL NOTES
-- -------------------------------------------------------
create table if not exists public.internal_notes (
  id               uuid primary key default gen_random_uuid(),
  conversation_id  uuid not null references public.conversations (id) on delete cascade,
  admin_id         uuid not null references public.profiles (id) on delete cascade,
  content          text not null,
  created_at       timestamptz not null default now()
);

create index idx_internal_notes_conversation on public.internal_notes (conversation_id, created_at);

-- -------------------------------------------------------
-- 6. CONVERSATION EVENTS
-- -------------------------------------------------------
create table if not exists public.conversation_events (
  id               uuid primary key default gen_random_uuid(),
  conversation_id  uuid not null references public.conversations (id) on delete cascade,
  actor_id         text,
  event_type       text not null,
  metadata         jsonb default '{}'::jsonb,
  created_at       timestamptz not null default now()
);

create index idx_conversation_events_conversation on public.conversation_events (conversation_id, created_at);
create index idx_conversation_events_type on public.conversation_events (event_type);

-- -------------------------------------------------------
-- 7. FAQ ENTRIES
-- -------------------------------------------------------
create table if not exists public.faq_entries (
  id           uuid primary key default gen_random_uuid(),
  question     text not null,
  answer       text not null,
  category     text,
  is_published boolean not null default false,
  sort_order   int not null default 0,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);

create index idx_faq_entries_category on public.faq_entries (category);
create index idx_faq_entries_published on public.faq_entries (is_published, sort_order);

-- -------------------------------------------------------
-- 8. KNOWLEDGE SOURCES
-- -------------------------------------------------------
create table if not exists public.knowledge_sources (
  id           uuid primary key default gen_random_uuid(),
  title        text not null,
  content      text not null,
  source_type  text not null default 'manual',
  is_active    boolean not null default true,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);

create index idx_knowledge_sources_active on public.knowledge_sources (is_active);

-- -------------------------------------------------------
-- 9. CHAT SETTINGS (singleton row)
-- -------------------------------------------------------
create table if not exists public.chat_settings (
  id                  uuid primary key default gen_random_uuid(),
  welcome_message     text not null default 'Hi there! I''m the Agent Daemon assistant. How can I help you today?',
  suggested_questions jsonb not null default '["What is Agent Daemon?", "How does Arbiter work?", "How can I get started?"]'::jsonb,
  ai_enabled          boolean not null default true,
  ai_provider         text not null default 'openai',
  ai_model            text,
  updated_at          timestamptz not null default now()
);


-- =============================================================================
-- ROW-LEVEL SECURITY (RLS)
-- =============================================================================

-- Enable RLS on every table
alter table public.profiles            enable row level security;
alter table public.conversations       enable row level security;
alter table public.messages            enable row level security;
alter table public.visitor_sessions    enable row level security;
alter table public.internal_notes      enable row level security;
alter table public.conversation_events enable row level security;
alter table public.faq_entries         enable row level security;
alter table public.knowledge_sources   enable row level security;
alter table public.chat_settings       enable row level security;

-- ----- SECURITY DEFINER HELPERS (avoids RLS recursion on profiles) -----
create or replace function public.is_admin()
returns boolean
language sql
security definer
stable
set search_path = public
as $$
  select exists (
    select 1 from public.profiles where id = auth.uid() and role = 'admin'
  );
$$;

create or replace function public.is_staff()
returns boolean
language sql
security definer
stable
set search_path = public
as $$
  select exists (
    select 1 from public.profiles where id = auth.uid() and role in ('admin', 'agent')
  );
$$;

-- ----- PROFILES -----
create policy "Admins can read all profiles"
  on public.profiles for select
  using (public.is_admin());

create policy "Users can read own profile"
  on public.profiles for select
  using (id = auth.uid());

create policy "Users can update own profile without changing role"
  on public.profiles for update
  using (id = auth.uid())
  with check (id = auth.uid() and role = (select p.role from public.profiles p where p.id = auth.uid()));

-- ----- CONVERSATIONS -----
create policy "Admins can read all conversations"
  on public.conversations for select
  using (
    exists (
      select 1 from public.profiles p where p.id = auth.uid() and p.role in ('admin', 'agent')
    )
  );

create policy "Admins can update conversations"
  on public.conversations for update
  using (
    exists (
      select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin'
    )
  );

create policy "Visitors can read own conversations via session"
  on public.conversations for select
  using (
    exists (
      select 1 from public.visitor_sessions vs
       where vs.conversation_id = conversations.id
         and vs.session_token = current_setting('request.headers', true)::json ->> 'x-session-token'
    )
  );

-- Insert/update for conversations, messages, visitor_sessions, and conversation_events
-- are performed exclusively by server-side API routes using the service_role key
-- (which bypasses RLS), so no permissive anon insert/all policies are needed.

-- ----- MESSAGES -----
create policy "Admins can read all messages"
  on public.messages for select
  using (
    exists (
      select 1 from public.profiles p where p.id = auth.uid() and p.role in ('admin', 'agent')
    )
  );

create policy "Visitors can read own messages via session"
  on public.messages for select
  using (
    exists (
      select 1 from public.visitor_sessions vs
       where vs.conversation_id = messages.conversation_id
         and vs.session_token = current_setting('request.headers', true)::json ->> 'x-session-token'
    )
  );

-- Messages are inserted by server-side API routes via service_role.

create policy "Admins can update messages"
  on public.messages for update
  using (
    exists (
      select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin'
    )
  );

-- ----- VISITOR SESSIONS -----
-- No public/anon policies: visitor_sessions are only accessed server-side via service_role.

-- ----- INTERNAL NOTES -----
create policy "Only admins can read internal notes"
  on public.internal_notes for select
  using (
    exists (
      select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin'
    )
  );

create policy "Only admins can insert internal notes"
  on public.internal_notes for insert
  with check (
    exists (
      select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin'
    )
  );

-- ----- CONVERSATION EVENTS -----
create policy "Admins can read conversation events"
  on public.conversation_events for select
  using (
    exists (
      select 1 from public.profiles p where p.id = auth.uid() and p.role in ('admin', 'agent')
    )
  );

-- Conversation events are inserted server-side via service_role.

-- ----- FAQ ENTRIES -----
create policy "Anyone can read published FAQs"
  on public.faq_entries for select
  using (is_published = true);

create policy "Admins can read all FAQs"
  on public.faq_entries for select
  using (
    exists (
      select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin'
    )
  );

create policy "Admins can manage FAQs"
  on public.faq_entries for all
  using (
    exists (
      select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin'
    )
  );

-- ----- KNOWLEDGE SOURCES -----
create policy "Only admins can manage knowledge sources"
  on public.knowledge_sources for all
  using (
    exists (
      select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin'
    )
  );

-- ----- CHAT SETTINGS -----
create policy "Anyone can read chat settings"
  on public.chat_settings for select
  using (true);

create policy "Only admins can update chat settings"
  on public.chat_settings for update
  using (
    exists (
      select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin'
    )
  );


-- =============================================================================
-- REALTIME – enable for tables that need live updates
-- =============================================================================
alter publication supabase_realtime add table public.messages;
alter publication supabase_realtime add table public.conversations;
alter publication supabase_realtime add table public.conversation_events;


-- =============================================================================
-- HELPER FUNCTION: auto-update updated_at
-- =============================================================================
create or replace function public.handle_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

create trigger set_updated_at_conversations
  before update on public.conversations
  for each row execute function public.handle_updated_at();

create trigger set_updated_at_faq_entries
  before update on public.faq_entries
  for each row execute function public.handle_updated_at();

create trigger set_updated_at_knowledge_sources
  before update on public.knowledge_sources
  for each row execute function public.handle_updated_at();

create trigger set_updated_at_chat_settings
  before update on public.chat_settings
  for each row execute function public.handle_updated_at();

-- =============================================================================
-- GRANTS (required for Supabase API roles)
-- =============================================================================
grant usage on schema public to anon, authenticated, service_role;
grant all on all tables in schema public to service_role;
grant all on all sequences in schema public to service_role;
grant select, insert, update, delete on all tables in schema public to authenticated;
grant select on public.faq_entries, public.chat_settings to anon;
