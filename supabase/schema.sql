-- QuickCart database schema
-- Run this in the Supabase SQL Editor (SQL Editor -> New query -> paste -> Run),
-- then run seed.sql. Optionally run policies.sql for production-style RLS.
--
-- The backend connects with the service_role key, which bypasses Row Level
-- Security, so RLS is not required for the app to work. See policies.sql for the
-- production-correct policies.

-- gen_random_uuid() lives in pgcrypto; enabled by default on Supabase, but be explicit.
create extension if not exists pgcrypto;

-- ---------------------------------------------------------------------------
-- products
-- ---------------------------------------------------------------------------
create table if not exists public.products (
  id          uuid primary key default gen_random_uuid(),
  name        text not null,
  description text not null default '',
  price       numeric(10, 2) not null check (price >= 0),
  image_url   text,
  stock       integer not null default 0 check (stock >= 0),
  created_at  timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- orders
-- ---------------------------------------------------------------------------
create table if not exists public.orders (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid not null references auth.users (id) on delete cascade,
  total      numeric(10, 2) not null check (total >= 0),
  status     text not null default 'confirmed',
  created_at timestamptz not null default now()
);

create index if not exists orders_user_id_idx on public.orders (user_id);
create index if not exists orders_created_at_idx on public.orders (created_at desc);

-- ---------------------------------------------------------------------------
-- order_items
-- ---------------------------------------------------------------------------
create table if not exists public.order_items (
  id         uuid primary key default gen_random_uuid(),
  order_id   uuid not null references public.orders (id) on delete cascade,
  product_id uuid not null references public.products (id),
  quantity   integer not null check (quantity > 0),
  unit_price numeric(10, 2) not null check (unit_price >= 0)
);

create index if not exists order_items_order_id_idx on public.order_items (order_id);
