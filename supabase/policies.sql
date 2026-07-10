-- QuickCart Row Level Security (RLS) — OPTIONAL for this exam.
--
-- The backend uses the Supabase service_role key, which bypasses RLS entirely,
-- so the app runs correctly whether or not these policies are applied. This file
-- documents the production-correct policies you WOULD apply if the frontend (or
-- any anon/authenticated client) talked to the database directly.
--
-- Run this only if you want RLS enabled. With RLS on and no service_role, the
-- backend would need to forward each user's JWT to Supabase.

-- ---------------------------------------------------------------------------
-- products: readable by anyone, writable by no one (managed via seed/admin).
-- ---------------------------------------------------------------------------
alter table public.products enable row level security;

create policy "products are viewable by everyone"
  on public.products
  for select
  using (true);

-- ---------------------------------------------------------------------------
-- orders: a user can only see and create their own orders.
-- ---------------------------------------------------------------------------
alter table public.orders enable row level security;

create policy "users can view their own orders"
  on public.orders
  for select
  using (auth.uid() = user_id);

create policy "users can create their own orders"
  on public.orders
  for insert
  with check (auth.uid() = user_id);

-- ---------------------------------------------------------------------------
-- order_items: visible/insertable only for orders the user owns.
-- ---------------------------------------------------------------------------
alter table public.order_items enable row level security;

create policy "users can view items of their own orders"
  on public.order_items
  for select
  using (
    exists (
      select 1 from public.orders o
      where o.id = order_items.order_id
        and o.user_id = auth.uid()
    )
  );

create policy "users can insert items for their own orders"
  on public.order_items
  for insert
  with check (
    exists (
      select 1 from public.orders o
      where o.id = order_items.order_id
        and o.user_id = auth.uid()
    )
  );
