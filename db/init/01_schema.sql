-- QuickCart database schema (self-contained Postgres)
-- Runs automatically on first container start via docker-entrypoint-initdb.d.

create extension if not exists pgcrypto;

-- ---------------------------------------------------------------------------
-- users — local email/password accounts (auth handled by the backend)
-- ---------------------------------------------------------------------------
create table if not exists users (
  id            uuid primary key default gen_random_uuid(),
  email         text not null unique,
  password_hash text not null,
  created_at    timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- products
-- ---------------------------------------------------------------------------
create table if not exists products (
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
create table if not exists orders (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid not null references users (id) on delete cascade,
  total      numeric(10, 2) not null check (total >= 0),
  status     text not null default 'confirmed',
  created_at timestamptz not null default now()
);

create index if not exists orders_user_id_idx on orders (user_id);
create index if not exists orders_created_at_idx on orders (created_at desc);

-- ---------------------------------------------------------------------------
-- order_items
-- ---------------------------------------------------------------------------
create table if not exists order_items (
  id         uuid primary key default gen_random_uuid(),
  order_id   uuid not null references orders (id) on delete cascade,
  product_id uuid not null references products (id),
  quantity   integer not null check (quantity > 0),
  unit_price numeric(10, 2) not null check (unit_price >= 0)
);

create index if not exists order_items_order_id_idx on order_items (order_id);

-- ---------------------------------------------------------------------------
-- page_views — lightweight page analytics (nice-to-have)
-- ---------------------------------------------------------------------------
create table if not exists page_views (
  id         uuid primary key default gen_random_uuid(),
  path       text not null,
  created_at timestamptz not null default now()
);

create index if not exists page_views_path_idx on page_views (path);
