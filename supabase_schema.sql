-- Supabase Database Schema for Copra Dashboard
-- Copy and paste this script into the Supabase SQL Editor to set up your database tables.

-- ==========================================
-- 1. Profiles Table (Linked to Supabase Auth)
-- ==========================================
create table if not exists public.profiles (
  id uuid references auth.users on delete cascade primary key,
  name text not null,
  username text unique,
  email text not null,
  phone text,
  bio text,
  avatar text, -- Base64 encoded avatar image
  role text not null default 'User',
  permissions jsonb not null default '{}'::jsonb, -- Granular permissions e.g., {"can_edit_paid_invoices": true}
  is_active boolean not null default true,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Enable Row Level Security (RLS)
alter table public.profiles enable row level security;

-- Create policies for Profiles
drop policy if exists "Allow public read access to profiles" on public.profiles;
create policy "Allow public read access to profiles" on public.profiles
  for select using (true);

drop policy if exists "Allow users to update their own profile" on public.profiles;
create policy "Allow users to update their own profile" on public.profiles
  for update using (auth.uid() = id);

drop policy if exists "Allow Super Admins to update all profiles" on public.profiles;
create policy "Allow Super Admins to update all profiles" on public.profiles
  for update using (
    exists (
      select 1 from public.profiles
      where id = auth.uid() and role = 'Super Admin'
    )
  );

drop policy if exists "Allow users to insert their own profile" on public.profiles;
create policy "Allow users to insert their own profile" on public.profiles
  for insert with check (auth.uid() = id);

-- ==========================================
-- 2. Customers Table (NEW)
-- ==========================================
create table if not exists public.customers (
  id uuid default gen_random_uuid() primary key,
  name text not null,
  phone text,
  email text,
  status text not null default 'Client',
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

alter table public.customers enable row level security;

drop policy if exists "Allow authenticated read access to customers" on public.customers;
create policy "Allow authenticated read access to customers" on public.customers
  for select using (true);

drop policy if exists "Allow authenticated users to manage customers" on public.customers;
create policy "Allow authenticated users to manage customers" on public.customers
  for all using (true);

-- ==========================================
-- 3. Products Table
-- ==========================================
create table if not exists public.products (
  id text primary key, -- Custom string ID or UUID
  name text not null,
  sku text, -- NEW: Barcode/SKU
  price decimal(10, 2) not null, -- Selling Price
  cost_price decimal(10, 2), -- NEW: Cost Price
  stock integer not null default 0,
  category text,
  image_url text, -- NEW: Product image
  status text not null default 'Active', -- NEW: Active, Draft, Out of Stock
  variants jsonb not null default '[]'::jsonb, -- NEW: Product variants
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

alter table public.products enable row level security;

drop policy if exists "Allow public read access to products" on public.products;
create policy "Allow public read access to products" on public.products
  for select using (true);

drop policy if exists "Allow authenticated users to manage products" on public.products;
create policy "Allow authenticated users to manage products" on public.products
  for all using (true);

-- ==========================================
-- 4. Orders Table (Reservations)
-- ==========================================
create table if not exists public.orders (
  id text primary key,
  customer text not null,
  customer_id uuid references public.customers(id), -- NEW: Link to customer
  email text not null,
  total decimal(10, 2) not null,
  status text not null check (status in ('Pending', 'Completed', 'Shipped', 'Cancelled')),
  date date not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

alter table public.orders enable row level security;

drop policy if exists "Allow public read access to orders" on public.orders;
create policy "Allow public read access to orders" on public.orders
  for select using (true);

drop policy if exists "Allow authenticated users to manage orders" on public.orders;
create policy "Allow authenticated users to manage orders" on public.orders
  for all using (true);

-- ==========================================
-- 5. Invoices Table
-- ==========================================
create table if not exists public.invoices (
  id text primary key,
  client text not null,
  customer_id uuid references public.customers(id), -- NEW: Link to customer
  order_id text references public.orders(id), -- NEW: Link to order
  date date not null,
  due_date date, -- NEW: Due Date
  total decimal(10, 2) not null,
  subtotal decimal(10, 2), -- NEW: Subtotal before tax/discount
  status text not null check (status in ('Draft', 'Paid', 'Sent', 'Overdue', 'Partially Paid')), -- Updated statuses
  items jsonb not null default '[]'::jsonb, -- Array of items: { name, price, quantity, tax, discount }
  tax decimal(10, 2) default 0,
  discount decimal(10, 2) default 0,
  notes text, -- NEW: Notes & Terms
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

alter table public.invoices enable row level security;

drop policy if exists "Allow public read access to invoices" on public.invoices;
create policy "Allow public read access to invoices" on public.invoices
  for select using (true);

drop policy if exists "Allow authenticated users to manage invoices" on public.invoices;
create policy "Allow authenticated users to manage invoices" on public.invoices
  for all using (true);

-- ==========================================
-- 6. Coupons Table
-- ==========================================
create table if not exists public.coupons (
  id text primary key,
  code text unique not null,
  discount decimal(10, 2) not null,
  type text not null check (type in ('percentage', 'fixed')),
  active boolean default true,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

alter table public.coupons enable row level security;

drop policy if exists "Allow public read access to coupons" on public.coupons;
create policy "Allow public read access to coupons" on public.coupons
  for select using (true);

drop policy if exists "Allow authenticated users to manage coupons" on public.coupons;
create policy "Allow authenticated users to manage coupons" on public.coupons
  for all using (true);

-- ==========================================
-- 7. Trigger to automatically create profile on sign up
-- ==========================================
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, name, username, email)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'name', split_part(new.email, '@', 1)),
    coalesce(new.raw_user_meta_data->>'username', split_part(new.email, '@', 1)),
    new.email
  );
  return new;
end;
$$ language plpgsql security definer;

create or replace trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();
