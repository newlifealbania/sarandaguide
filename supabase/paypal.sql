-- PayPal payments. Run once in Supabase: SQL Editor > New query > paste > Run.
-- Safe to run more than once.

begin;

-- Listing plans now use PayPal
alter table public.subscriptions add column if not exists paypal_subscription_id text unique;

-- One row for each moving guide sale
create table if not exists public.purchases (
  id uuid primary key default gen_random_uuid(),
  paypal_order_id text not null unique,
  paypal_capture_id text,
  download_key text not null unique,
  mode text not null check (mode in ('sandbox', 'live')),
  amount numeric(10, 2) not null,
  buyer_email text,
  status text not null default 'created'
    check (status in ('created', 'pending', 'paid', 'failed', 'refunded')),
  created_at timestamptz not null default now(),
  paid_at timestamptz
);

-- PayPal plan and webhook IDs
create table if not exists public.site_settings (
  key text primary key,
  value jsonb not null default '{}'::jsonb
);

-- No policies on purpose: only the site's own server can read or change these
alter table public.purchases enable row level security;
alter table public.site_settings enable row level security;

-- Private storage for the paid PDF
insert into storage.buckets (id, name, public)
values ('paid-downloads', 'paid-downloads', false)
on conflict (id) do update set public = false;

commit;
