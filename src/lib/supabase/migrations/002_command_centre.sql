-- =============================================================================
-- Migration 002: AgentDaemon Command Centre (Multi-Product + Web Push)
-- Additive migration on top of existing schema.sql
-- =============================================================================

-- 1. Add product_source to conversations
alter table public.conversations
  add column if not exists product_source text not null default 'agentdaemon'
  check (product_source in ('agentdaemon', 'arbiter', 'incident-agent'));

create index if not exists idx_conversations_product_source
  on public.conversations (product_source, updated_at desc);

-- 2. Push Subscriptions (one row per admin device)
create table if not exists public.push_subscriptions (
  id           uuid primary key default gen_random_uuid(),
  admin_id     uuid not null references public.profiles(id) on delete cascade,
  endpoint     text not null unique,
  p256dh       text not null,
  auth         text not null,
  device_name  text,
  user_agent   text,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now(),
  last_used_at timestamptz
);

create index if not exists idx_push_subscriptions_admin
  on public.push_subscriptions (admin_id);

-- 3. Per-admin Notification Preferences
create table if not exists public.notification_preferences (
  admin_id               uuid primary key references public.profiles(id) on delete cascade,
  enabled                boolean not null default true,
  agentdaemon_enabled    boolean not null default true,
  arbiter_enabled        boolean not null default true,
  incident_agent_enabled boolean not null default true,
  new_message_enabled    boolean not null default true,
  human_request_enabled  boolean not null default true,
  updated_at             timestamptz not null default now()
);

-- Enable RLS
alter table public.push_subscriptions       enable row level security;
alter table public.notification_preferences enable row level security;

-- RLS: Admins can manage only their own push subscriptions & preferences
drop policy if exists "Admins manage own push subscriptions" on public.push_subscriptions;
create policy "Admins manage own push subscriptions"
  on public.push_subscriptions for all
  using (admin_id = auth.uid() and public.is_admin())
  with check (admin_id = auth.uid() and public.is_admin());

drop policy if exists "Admins manage own notification preferences" on public.notification_preferences;
create policy "Admins manage own notification preferences"
  on public.notification_preferences for all
  using (admin_id = auth.uid() and public.is_admin())
  with check (admin_id = auth.uid() and public.is_admin());

-- Triggers
drop trigger if exists set_updated_at_push_subscriptions on public.push_subscriptions;
create trigger set_updated_at_push_subscriptions
  before update on public.push_subscriptions
  for each row execute function public.handle_updated_at();

drop trigger if exists set_updated_at_notification_preferences on public.notification_preferences;
create trigger set_updated_at_notification_preferences
  before update on public.notification_preferences
  for each row execute function public.handle_updated_at();

-- Grants for Supabase API roles
grant all on public.push_subscriptions, public.notification_preferences to service_role;
grant select, insert, update, delete on public.push_subscriptions, public.notification_preferences to authenticated;

-- 4. Cross-instance atomic bootstrap lock & hard 2-admin cap
create table if not exists public.admin_bootstrap_state (
  id        int primary key check (id = 1),
  locked    boolean not null default false,
  completed boolean not null default false,
  locked_at timestamptz
);

insert into public.admin_bootstrap_state (id, locked, completed)
values (1, false, false)
on conflict (id) do nothing;

alter table public.admin_bootstrap_state enable row level security;
-- No policies for anon/authenticated: accessible only via service_role.
grant all on public.admin_bootstrap_state to service_role;

create or replace function public.claim_admin_bootstrap()
returns text
language plpgsql
security definer
set search_path = public
as $$
declare
  v_completed boolean;
  v_claimed int;
begin
  -- Serialize across all instances on the single row id = 1
  select completed into v_completed
    from public.admin_bootstrap_state
   where id = 1
   for update;

  if v_completed or exists (select 1 from public.profiles limit 1) then
    update public.admin_bootstrap_state
       set completed = true, locked = true
     where id = 1;
    return 'already_completed';
  end if;

  update public.admin_bootstrap_state
     set locked = true, locked_at = now()
   where id = 1
     and completed = false
     and (locked = false or locked_at < now() - interval '60 seconds')
  returning id into v_claimed;

  if v_claimed is null then
    return 'in_progress';
  end if;

  return 'claimed';
end;
$$;

create or replace function public.enforce_max_two_admins()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if new.role = 'admin' and (select count(*) from public.profiles where role = 'admin') >= 2 then
    raise exception 'Maximum of 2 administrator accounts allowed';
  end if;
  return new;
end;
$$;

drop trigger if exists trg_enforce_max_two_admins on public.profiles;
create trigger trg_enforce_max_two_admins
  before insert on public.profiles
  for each row execute function public.enforce_max_two_admins();
