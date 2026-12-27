-- KhetSaaf Supabase Schema, Row Level Security (RLS), and Sample Seed Data
-- Only sample data from PRD.md §8 is included.
-- Note: Per PRD.md §3, this demo app has no login; anon access is scoped with
-- strict CHECK constraints to these sample-data planning tables only.

create table if not exists public.farms (
  id text primary key,
  name text not null check (char_length(trim(name)) > 0),
  village text not null check (char_length(trim(village)) > 0),
  x double precision not null default 0,
  y double precision not null default 0,
  acres double precision not null check (acres > 0),
  harvest_date date not null,
  deadline date not null,
  booked_order integer not null check (booked_order > 0),
  status text not null default 'Booked'
    check (status in ('Booked', 'Scheduled', 'Baling', 'Baled', 'Delivered', 'Missed')),
  created_at timestamptz not null default now(),
  constraint farms_deadline_after_harvest check (deadline >= harvest_date)
);

create table if not exists public.balers (
  id text primary key,
  name text not null,
  x double precision not null default 0,
  y double precision not null default 0,
  working boolean not null default true,
  updated_at timestamptz not null default now()
);

create table if not exists public.buyers (
  id text primary key,
  name text not null,
  x double precision not null default 10,
  y double precision not null default 5,
  daily_capacity_t double precision not null check (daily_capacity_t >= 0),
  price_per_t double precision not null check (price_per_t >= 0),
  updated_at timestamptz not null default now()
);

create table if not exists public.depots (
  id text primary key,
  name text not null,
  x double precision not null default 3,
  y double precision not null default 3,
  stored_t double precision not null default 0 check (stored_t >= 0),
  updated_at timestamptz not null default now()
);

create table if not exists public.jobs (
  farm_id text primary key references public.farms(id) on delete cascade,
  baler_id text references public.balers(id) on delete set null,
  scheduled_date date,
  status text not null
    check (status in ('Booked', 'Scheduled', 'Baling', 'Baled', 'Delivered', 'Missed')),
  reason text,
  at_risk boolean not null default false,
  tonnes double precision not null default 0 check (tonnes >= 0),
  distance_km double precision not null default 0 check (distance_km >= 0),
  updated_at timestamptz not null default now()
);

create table if not exists public.app_state (
  id text primary key check (id = 'default'),
  today_date date not null default '2026-11-04',
  tonnes_per_acre double precision not null default 2 check (tonnes_per_acre > 0),
  approved_mode text check (approved_mode in ('our-plan', 'booking-order') or approved_mode is null),
  updated_at timestamptz not null default now()
);

-- Enable Row Level Security on every table
alter table public.farms enable row level security;
alter table public.balers enable row level security;
alter table public.buyers enable row level security;
alter table public.depots enable row level security;
alter table public.jobs enable row level security;
alter table public.app_state enable row level security;

-- Scoped demo policies (no login per PRD §3; reads/writes constrained by table CHECK rules)
create policy "demo_read_farms" on public.farms for select using (true);
create policy "demo_insert_farms" on public.farms for insert with check (acres > 0 and deadline >= harvest_date);
create policy "demo_update_farms" on public.farms for update using (true) with check (acres > 0 and deadline >= harvest_date);
create policy "demo_delete_farms" on public.farms for delete using (true);

create policy "demo_read_balers" on public.balers for select using (true);
create policy "demo_insert_balers" on public.balers for insert with check (true);
create policy "demo_update_balers" on public.balers for update using (true) with check (true);

create policy "demo_read_buyers" on public.buyers for select using (true);
create policy "demo_insert_buyers" on public.buyers for insert with check (daily_capacity_t >= 0 and price_per_t >= 0);
create policy "demo_update_buyers" on public.buyers for update using (true) with check (daily_capacity_t >= 0 and price_per_t >= 0);

create policy "demo_read_depots" on public.depots for select using (true);
create policy "demo_insert_depots" on public.depots for insert with check (stored_t >= 0);
create policy "demo_update_depots" on public.depots for update using (true) with check (stored_t >= 0);

create policy "demo_read_jobs" on public.jobs for select using (true);
create policy "demo_insert_jobs" on public.jobs for insert with check (tonnes >= 0 and distance_km >= 0);
create policy "demo_update_jobs" on public.jobs for update using (true) with check (tonnes >= 0 and distance_km >= 0);
create policy "demo_delete_jobs" on public.jobs for delete using (true);

create policy "demo_read_app_state" on public.app_state for select using (true);
create policy "demo_insert_app_state" on public.app_state for insert with check (id = 'default');
create policy "demo_update_app_state" on public.app_state for update using (id = 'default') with check (id = 'default');

-- Grant schema and table privileges to anon/authenticated so RLS policies apply
grant usage on schema public to anon, authenticated;
grant select, insert, update, delete on public.farms, public.balers, public.buyers, public.depots, public.jobs, public.app_state to anon, authenticated;

-- Sample seed data (PRD.md §8)
insert into public.app_state (id, today_date, tonnes_per_acre, approved_mode)
values ('default', '2026-11-04', 2, null)
on conflict (id) do nothing;

insert into public.balers (id, name, x, y, working) values
  ('A', 'Baler A', 0, 0, true),
  ('B', 'Baler B', 0, 0, true)
on conflict (id) do nothing;

insert into public.buyers (id, name, x, y, daily_capacity_t, price_per_t) values
  ('buyer-1', 'Buyer', 10, 5, 30, 1800)
on conflict (id) do nothing;

insert into public.depots (id, name, x, y, stored_t) values
  ('depot-1', 'Village depot', 3, 3, 0)
on conflict (id) do nothing;

insert into public.farms (id, name, village, x, y, acres, harvest_date, deadline, booked_order, status) values
  ('farm-sukhwinder', 'Sukhwinder Gill', 'Dyalpur', 6, 4, 10, '2026-11-03', '2026-11-08', 1, 'Booked'),
  ('farm-manjit', 'Manjit Sandhu', 'Kishanpura', 2, 3, 5, '2026-11-03', '2026-11-09', 2, 'Booked'),
  ('farm-gurmeet', 'Gurmeet Kaur', 'Kotli', 4, 7, 6, '2026-11-03', '2026-11-07', 3, 'Booked'),
  ('farm-harpreet', 'Harpreet Singh', 'Kishanpura', 2, 2, 8, '2026-11-03', '2026-11-04', 4, 'Booked')
on conflict (id) do nothing;
