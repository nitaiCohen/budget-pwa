-- ============================================================
-- Budget PWA — Schema v2 (with Auth + RLS)
-- Run this in Supabase SQL Editor
-- ============================================================

-- Drop old tables if exist
drop table if exists salary_entries cascade;
drop table if exists expenses cascade;
drop table if exists categories cascade;
drop table if exists settings cascade;

-- Settings (one row per user)
create table settings (
  id bigserial primary key,
  user_id uuid references auth.users(id) on delete cascade not null unique,
  salary_day integer not null default 10,
  onboarded boolean not null default false,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- Categories
create table categories (
  id bigserial primary key,
  user_id uuid references auth.users(id) on delete cascade not null,
  name text not null,
  budget numeric not null default 0,
  alert_pct integer not null default 25,
  created_at timestamptz default now()
);

-- Expenses
create table expenses (
  id bigserial primary key,
  user_id uuid references auth.users(id) on delete cascade not null,
  amount numeric not null,
  category_id bigint references categories(id) on delete set null,
  category_name text,
  date date not null,
  note text default '',
  created_at timestamptz default now()
);

-- Salary entries
create table salary_entries (
  id bigserial primary key,
  user_id uuid references auth.users(id) on delete cascade not null,
  cycle_start date not null,
  amount numeric not null,
  created_at timestamptz default now(),
  unique(user_id, cycle_start)
);

-- ── Row Level Security ────────────────────────────────────────
alter table settings enable row level security;
alter table categories enable row level security;
alter table expenses enable row level security;
alter table salary_entries enable row level security;

-- Each user sees only their own data
create policy "users own settings" on settings
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "users own categories" on categories
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "users own expenses" on expenses
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "users own salary_entries" on salary_entries
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
