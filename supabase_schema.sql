-- =====================================================================
-- BASTA E-COMMERCE FURNITURE APPLICATION - SUPABASE DATABASE SCHEMA
-- =====================================================================

-- 1. Create Profiles Table (Role-based access control)
create table if not exists public.profiles (
  id uuid references auth.users on delete cascade primary key,
  username text unique not null,
  avatar_url text,
  address text,
  mobile text,
  role text not null default 'user' check (role in ('user', 'admin')),
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 2. Create Products Table (Furniture database)
create table if not exists public.products (
  id uuid default gen_random_uuid() primary key,
  name text not null,
  description text,
  price numeric not null check (price >= 0),
  image_url text not null,
  category text not null check (category in ('Chairs', 'Sofas', 'Tables', 'Beds', 'Decor', 'Storage')),
  colors text[] default '{}',
  is_deleted boolean default false not null, -- Soft delete: hidden from user but kept in DB
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 3. Create Activity Logs Table (For admin operations audit)
create table if not exists public.activity_logs (
  id uuid default gen_random_uuid() primary key,
  admin_id uuid references public.profiles(id) on delete set null,
  admin_username text not null,
  action text not null, -- E.g., 'CREATE_PRODUCT', 'UPDATE_PRODUCT', 'DELETE_PRODUCT'
  details text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- =====================================================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- =====================================================================

-- Enable RLS
alter table public.profiles enable row level security;
alter table public.products enable row level security;
alter table public.activity_logs enable row level security;

-- PROFILES POLICIES
-- Anyone can view profiles (needed for displaying admin names, checking roles, etc.)
create policy "Allow public read access to profiles" 
  on public.profiles for select 
  using (true);

-- Users/Admins can update their own profile information
create policy "Allow users to update their own profiles" 
  on public.profiles for update 
  using (auth.uid() = id);

-- PRODUCTS POLICIES
-- Anyone can view active products
create policy "Allow public read access to active products" 
  on public.products for select 
  using (is_deleted = false);

-- Admins can perform all write operations on products
create policy "Allow admin write operations on products" 
  on public.products for all 
  using (
    exists (
      select 1 from public.profiles 
      where id = auth.uid() and role = 'admin'
    )
  );

-- ACTIVITY LOGS POLICIES
-- Only Admins can view activity logs
create policy "Allow admin read access to activity logs" 
  on public.activity_logs for select 
  using (
    exists (
      select 1 from public.profiles 
      where id = auth.uid() and role = 'admin'
    )
  );

-- Admins can create activity logs (log their own actions)
create policy "Allow admin insert access to activity logs" 
  on public.activity_logs for insert 
  with check (
    exists (
      select 1 from public.profiles 
      where id = auth.uid() and role = 'admin'
    )
  );

-- =====================================================================
-- TRIGGERS & FUNCTIONS
-- =====================================================================

-- Automatically create a profile row when a new user signs up in Supabase Auth
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, username, role, avatar_url)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'username', 'user_' || substr(new.id::text, 1, 8)),
    coalesce(new.raw_user_meta_data->>'role', 'user'),
    coalesce(
      new.raw_user_meta_data->>'avatar_url',
      'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&q=80' -- Default modern avatar
    )
  );
  return new;
end;
$$ language plpgsql security definer;

-- Trigger to execute user profile creation
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();
