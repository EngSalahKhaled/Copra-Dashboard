-- Supabase Database Schema for Copra Dashboard
-- Copy and paste this script into the Supabase SQL Editor to set up your database tables.

-- ==========================================
-- 1. Profiles Table (Linked to Supabase Auth)
-- ==========================================
create table public.profiles (
  id uuid references auth.users on delete cascade primary key,
  name text not null,
  username text unique,
  email text not null,
  phone text,
  bio text,
  avatar text, -- Base64 encoded avatar image
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Enable Row Level Security (RLS)
alter table public.profiles enable row level security;

-- Create policies for Profiles
create policy "Allow public read access to profiles" on public.profiles
  for select using (true);

create policy "Allow users to update their own profile" on public.profiles
  for update using (auth.uid() = id);

create policy "Allow users to insert their own profile" on public.profiles
  for insert with check (auth.uid() = id);

-- ==========================================
-- 2. Products Table
-- ==========================================
create table public.products (
  id text primary key, -- Custom string ID or UUID
  name text not null,
  price decimal(10, 2) not null,
  stock integer not null default 0,
  category text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

alter table public.products enable row level security;

create policy "Allow public read access to products" on public.products
  for select using (true);

create policy "Allow authenticated users to manage products" on public.products
  for all using (true); -- Set to true for easy testing, can be changed to auth.role() = 'authenticated'

-- ==========================================
-- 3. Orders Table (Reservations)
-- ==========================================
create table public.orders (
  id text primary key,
  customer text not null,
  email text not null,
  total decimal(10, 2) not null,
  status text not null check (status in ('Pending', 'Completed', 'Shipped', 'Cancelled')),
  date date not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

alter table public.orders enable row level security;

create policy "Allow public read access to orders" on public.orders
  for select using (true);

create policy "Allow authenticated users to manage orders" on public.orders
  for all using (true);

-- ==========================================
-- 4. Invoices Table
-- ==========================================
create table public.invoices (
  id text primary key,
  client text not null,
  date date not null,
  total decimal(10, 2) not null,
  status text not null check (status in ('Draft', 'Paid', 'Sent', 'Overdue')),
  items jsonb not null default '[]'::jsonb, -- Array of items: { name, price, quantity }
  tax decimal(5, 2) default 0,
  discount decimal(10, 2) default 0,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

alter table public.invoices enable row level security;

create policy "Allow public read access to invoices" on public.invoices
  for select using (true);

create policy "Allow authenticated users to manage invoices" on public.invoices
  for all using (true);

-- ==========================================
-- 5. Coupons Table
-- ==========================================
create table public.coupons (
  id text primary key,
  code text unique not null,
  discount decimal(10, 2) not null,
  type text not null check (type in ('percentage', 'fixed')),
  active boolean default true,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

alter table public.coupons enable row level security;

create policy "Allow public read access to coupons" on public.coupons
  for select using (true);

create policy "Allow authenticated users to manage coupons" on public.coupons
  for all using (true);

-- ==========================================
-- 6. Trigger to automatically create profile on sign up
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
