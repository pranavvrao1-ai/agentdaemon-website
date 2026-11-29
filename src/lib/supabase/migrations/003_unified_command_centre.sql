-- =============================================================================
-- Migration 003: AgentDaemon Unified Founder Operations Centre
-- Additive, idempotent migration on top of schema.sql + 002_command_centre.sql
-- =============================================================================

-- 1. First-party privacy-conscious analytics events
create table if not exists public.analytics_events (
  id             uuid primary key default gen_random_uuid(),
  product_source text not null default 'agentdaemon'
    check (product_source in ('agentdaemon', 'arbiter', 'incident-agent')),
  session_id     text not null,
  path           text not null default '/',
  referrer       text,
  utm_source     text,
  country        text,
  device_type    text not null default 'desktop'
    check (device_type in ('desktop', 'tablet', 'mobile')),
  browser        text not null default 'Other',
  created_at     timestamptz not null default now()
);

create index if not exists idx_analytics_events_created
  on public.analytics_events (created_at desc);

create index if not exists idx_analytics_events_product_created
  on public.analytics_events (product_source, created_at desc);

create index if not exists idx_analytics_events_session
  on public.analytics_events (session_id, created_at desc);

alter table public.analytics_events enable row level security;

drop policy if exists "Admins read analytics_events" on public.analytics_events;
create policy "Admins read analytics_events"
  on public.analytics_events for select
  using (public.is_admin());

grant all on public.analytics_events to service_role;
grant select on public.analytics_events to authenticated;

-- 2. Per-product website control configurations
create table if not exists public.website_configs (
  product_source   text primary key
    check (product_source in ('agentdaemon', 'arbiter', 'incident-agent')),
  maintenance_mode boolean not null default false,
  banner_enabled   boolean not null default false,
  banner_text      text not null default '',
  widget_enabled   boolean not null default true,
  feature_flags    jsonb not null default '{}'::jsonb,
  updated_by       uuid references public.profiles(id) on delete set null,
  updated_at       timestamptz not null default now()
);

insert into public.website_configs (product_source, maintenance_mode, banner_enabled, banner_text, widget_enabled)
values
  ('agentdaemon', false, false, '', true),
  ('arbiter', false, false, '', true),
  ('incident-agent', false, false, '', true)
on conflict (product_source) do nothing;

alter table public.website_configs enable row level security;

drop policy if exists "Admins manage website_configs" on public.website_configs;
create policy "Admins manage website_configs"
  on public.website_configs for all
  using (public.is_admin())
  with check (public.is_admin());

drop trigger if exists set_updated_at_website_configs on public.website_configs;
create trigger set_updated_at_website_configs
  before update on public.website_configs
  for each row execute function public.handle_updated_at();

grant all on public.website_configs to service_role;
grant select, update on public.website_configs to authenticated;

-- 3. Central activity and audit log
create table if not exists public.audit_logs (
  id             uuid primary key default gen_random_uuid(),
  product_source text not null default 'agentdaemon'
    check (product_source in ('agentdaemon', 'arbiter', 'incident-agent', 'ecosystem')),
  actor_id       uuid references public.profiles(id) on delete set null,
  actor_name     text,
  action         text not null,
  target_type    text,
  target_id      text,
  result         text not null default 'success'
    check (result in ('success', 'failure', 'warning')),
  metadata       jsonb not null default '{}'::jsonb,
  created_at     timestamptz not null default now()
);

create index if not exists idx_audit_logs_created
  on public.audit_logs (created_at desc);

create index if not exists idx_audit_logs_product_created
  on public.audit_logs (product_source, created_at desc);

alter table public.audit_logs enable row level security;

drop policy if exists "Admins read audit_logs" on public.audit_logs;
create policy "Admins read audit_logs"
  on public.audit_logs for select
  using (public.is_admin());

grant all on public.audit_logs to service_role;
grant select on public.audit_logs to authenticated;

-- 4. Additive operational notification preference columns
alter table public.notification_preferences
  add column if not exists website_unavailable_enabled boolean not null default true,
  add column if not exists infra_error_enabled boolean not null default true,
  add column if not exists unusual_traffic_enabled boolean not null default true,
  add column if not exists deployment_failed_enabled boolean not null default true,
  add column if not exists api_degraded_enabled boolean not null default true;
