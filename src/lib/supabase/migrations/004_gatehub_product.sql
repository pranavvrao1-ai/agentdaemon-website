-- Migration 004: recognize GateHub in the existing Founder Command Centre.
-- Additive only: preserves rows, policies, grants, RLS, and existing preferences.
-- Do not apply this migration to production as part of the local implementation task.

alter table public.conversations
  drop constraint if exists conversations_product_source_check;
alter table public.conversations
  add constraint conversations_product_source_check
  check (product_source in ('agentdaemon', 'arbiter', 'incident-agent', 'gatehub'));

alter table public.analytics_events
  drop constraint if exists analytics_events_product_source_check;
alter table public.analytics_events
  add constraint analytics_events_product_source_check
  check (product_source in ('agentdaemon', 'arbiter', 'incident-agent', 'gatehub'));

alter table public.website_configs
  drop constraint if exists website_configs_product_source_check;
alter table public.website_configs
  add constraint website_configs_product_source_check
  check (product_source in ('agentdaemon', 'arbiter', 'incident-agent', 'gatehub'));

alter table public.audit_logs
  drop constraint if exists audit_logs_product_source_check;
alter table public.audit_logs
  add constraint audit_logs_product_source_check
  check (product_source in ('agentdaemon', 'arbiter', 'incident-agent', 'gatehub', 'ecosystem'));

alter table public.notification_preferences
  add column if not exists gatehub_enabled boolean not null default false;

insert into public.website_configs (
  product_source,
  maintenance_mode,
  banner_enabled,
  banner_text,
  widget_enabled,
  feature_flags
)
values ('gatehub', false, false, '', true, '{}'::jsonb)
on conflict (product_source) do nothing;
