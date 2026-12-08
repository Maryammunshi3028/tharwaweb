-- TharwaQa platform schema: accounts, startup listings, expressions of interest.
-- Run once in Supabase: Dashboard -> SQL Editor -> New query -> paste -> Run.
-- Safe to re-run: every statement is idempotent.
--
-- Phase 1 scope: no payments, wallets or fund movements are modelled here on purpose.

-- ---------------------------------------------------------------------------
-- Profiles (one per auth user)
-- ---------------------------------------------------------------------------
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  role text not null default 'investor' check (role in ('investor', 'startup', 'admin')),
  full_name text not null default '',
  email text not null default '',
  phone text,
  organisation text,
  onboarded boolean not null default false,
  preferences jsonb,               -- investor Shariah / SDG / risk preferences
  consented_at timestamptz,
  created_at timestamptz not null default now()
);

-- Admin check used by the policies below. security definer so it can read
-- profiles without tripping over the profiles policies themselves.
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (select 1 from public.profiles where id = auth.uid() and role = 'admin');
$$;

-- Create the profile automatically on sign-up. Sign-up can only ever choose
-- investor or startup; admin is granted manually (see bottom of file).
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, role, full_name, email, phone, organisation, consented_at)
  values (
    new.id,
    case when new.raw_user_meta_data ->> 'role' = 'startup' then 'startup' else 'investor' end,
    coalesce(new.raw_user_meta_data ->> 'full_name', ''),
    coalesce(new.email, ''),
    new.raw_user_meta_data ->> 'phone',
    new.raw_user_meta_data ->> 'organisation',
    now()
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Users may edit their own profile but never their own role.
create or replace function public.guard_profile_role()
returns trigger
language plpgsql
as $$
begin
  -- Website users can't change their own role. The SQL Editor (no signed-in user,
  -- auth.uid() is null) and admins can.
  if new.role is distinct from old.role and auth.uid() is not null and not public.is_admin() then
    new.role := old.role;
  end if;
  return new;
end;
$$;

drop trigger if exists profiles_guard_role on public.profiles;
create trigger profiles_guard_role
  before update on public.profiles
  for each row execute function public.guard_profile_role();

alter table public.profiles enable row level security;

drop policy if exists "Read own profile" on public.profiles;
create policy "Read own profile" on public.profiles
  for select to authenticated using (id = auth.uid() or public.is_admin());

drop policy if exists "Update own profile" on public.profiles;
create policy "Update own profile" on public.profiles
  for update to authenticated using (id = auth.uid() or public.is_admin());

-- ---------------------------------------------------------------------------
-- Startup listings
-- ---------------------------------------------------------------------------
create table if not exists public.startups (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  owner_id uuid references public.profiles (id) on delete set null,
  status text not null default 'draft'
    check (status in ('draft', 'pending', 'published', 'changes_requested', 'rejected')),
  name text not null,
  tagline text,
  description text,
  logo_url text,
  cover_url text,
  sector text,
  stage text,
  founded_year int,
  city text,
  country text default 'Qatar',
  team_size int,
  website text,
  funding_sought text,             -- informational only
  use_of_funds text,
  contracts text[] not null default '{}',
  maqasid jsonb not null default '{"din":0,"nafs":0,"aql":0,"nasl":0,"mal":0}',
  sdgs int[] not null default '{}',
  risk text default 'medium' check (risk in ('low', 'medium', 'high')),
  horizon text default 'medium' check (horizon in ('short', 'medium', 'long')),
  shariah jsonb not null default '{"status":"under_review","halalRevenuePct":0,"debtRatioPct":0,"interestAssetsPct":0,"purificationPct":0}',
  why_invest jsonb not null default '[]',
  impacts text[] not null default '{}',
  risks text[] not null default '{}',
  impact_metrics jsonb not null default '[]',
  founders jsonb not null default '[]',
  featured boolean not null default false,
  admin_note text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create unique index if not exists startups_one_per_owner on public.startups (owner_id) where owner_id is not null;

-- Founders can draft and submit; only admins publish, set the Shariah verdict,
-- feature a listing or leave review notes.
create or replace function public.guard_startup_admin_fields()
returns trigger
language plpgsql
as $$
begin
  new.updated_at := now();
  -- Admins, and direct database access from the SQL Editor, may set any field.
  if public.is_admin() or auth.uid() is null then
    return new;
  end if;

  if tg_op = 'INSERT' then
    if new.status not in ('draft', 'pending') then new.status := 'draft'; end if;
    new.featured := false;
    new.admin_note := null;
    new.shariah := jsonb_set(new.shariah, '{status}', '"under_review"');
    new.shariah := new.shariah - 'reviewedBy' - 'reviewedAt';
  else
    -- Founders may move between draft and pending; anything else keeps the
    -- status the admin set (so editing a live listing keeps it live).
    if new.status not in ('draft', 'pending') then new.status := old.status; end if;
    new.featured := old.featured;
    new.admin_note := old.admin_note;
    new.owner_id := old.owner_id;
    new.slug := old.slug;
    new.shariah := jsonb_set(new.shariah, '{status}', coalesce(old.shariah -> 'status', '"under_review"'));
    new.shariah := (new.shariah - 'reviewedBy' - 'reviewedAt')
      || jsonb_strip_nulls(jsonb_build_object('reviewedBy', old.shariah -> 'reviewedBy', 'reviewedAt', old.shariah -> 'reviewedAt'));
  end if;
  return new;
end;
$$;

drop trigger if exists startups_guard on public.startups;
create trigger startups_guard
  before insert or update on public.startups
  for each row execute function public.guard_startup_admin_fields();

alter table public.startups enable row level security;

drop policy if exists "Anyone can read published startups" on public.startups;
create policy "Anyone can read published startups" on public.startups
  for select to anon, authenticated
  using (status = 'published' or owner_id = auth.uid() or public.is_admin());

drop policy if exists "Startup accounts create their listing" on public.startups;
create policy "Startup accounts create their listing" on public.startups
  for insert to authenticated
  with check (
    (owner_id = auth.uid() and exists (select 1 from public.profiles where id = auth.uid() and role = 'startup'))
    or public.is_admin()
  );

drop policy if exists "Owners and admins update listings" on public.startups;
create policy "Owners and admins update listings" on public.startups
  for update to authenticated using (owner_id = auth.uid() or public.is_admin());

drop policy if exists "Admins delete listings" on public.startups;
create policy "Admins delete listings" on public.startups
  for delete to authenticated using (public.is_admin());

-- ---------------------------------------------------------------------------
-- Expressions of interest (no money, just intent + contact exchange)
-- ---------------------------------------------------------------------------
create table if not exists public.interests (
  id uuid primary key default gen_random_uuid(),
  investor_id uuid not null references public.profiles (id) on delete cascade,
  startup_id uuid not null references public.startups (id) on delete cascade,
  investor_name text not null,
  investor_email text not null,
  investor_phone text,
  intended_range text,
  message text,
  status text not null default 'submitted'
    check (status in ('submitted', 'contacted', 'in_discussion', 'completed', 'closed')),
  history jsonb not null default '[]',
  created_at timestamptz not null default now(),
  unique (investor_id, startup_id)
);

alter table public.interests enable row level security;

drop policy if exists "Investors create their own interests" on public.interests;
create policy "Investors create their own interests" on public.interests
  for insert to authenticated
  with check (
    investor_id = auth.uid()
    and exists (select 1 from public.profiles where id = auth.uid() and role = 'investor')
    and exists (select 1 from public.startups where id = startup_id and status = 'published')
  );

drop policy if exists "Parties read their interests" on public.interests;
create policy "Parties read their interests" on public.interests
  for select to authenticated
  using (
    investor_id = auth.uid()
    or exists (select 1 from public.startups s where s.id = startup_id and s.owner_id = auth.uid())
    or public.is_admin()
  );

drop policy if exists "Parties update interest status" on public.interests;
create policy "Parties update interest status" on public.interests
  for update to authenticated
  using (
    investor_id = auth.uid()
    or exists (select 1 from public.startups s where s.id = startup_id and s.owner_id = auth.uid())
    or public.is_admin()
  );

-- ---------------------------------------------------------------------------
-- Founder contact details: only the owner, admins, and investors who have
-- expressed interest can read them.
-- ---------------------------------------------------------------------------
create table if not exists public.startup_contacts (
  startup_id uuid primary key references public.startups (id) on delete cascade,
  contact_name text not null,
  email text not null,
  phone text
);

alter table public.startup_contacts enable row level security;

drop policy if exists "Contact visible after interest" on public.startup_contacts;
create policy "Contact visible after interest" on public.startup_contacts
  for select to authenticated
  using (
    exists (select 1 from public.startups s where s.id = startup_id and s.owner_id = auth.uid())
    or exists (select 1 from public.interests i where i.startup_id = startup_contacts.startup_id and i.investor_id = auth.uid())
    or public.is_admin()
  );

drop policy if exists "Owners write their contact" on public.startup_contacts;
create policy "Owners write their contact" on public.startup_contacts
  for all to authenticated
  using (exists (select 1 from public.startups s where s.id = startup_id and s.owner_id = auth.uid()) or public.is_admin())
  with check (exists (select 1 from public.startups s where s.id = startup_id and s.owner_id = auth.uid()) or public.is_admin());

-- ---------------------------------------------------------------------------
-- Investor watchlist
-- ---------------------------------------------------------------------------
create table if not exists public.saved_startups (
  user_id uuid not null references public.profiles (id) on delete cascade,
  startup_id uuid not null references public.startups (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, startup_id)
);

alter table public.saved_startups enable row level security;

drop policy if exists "Own watchlist" on public.saved_startups;
create policy "Own watchlist" on public.saved_startups
  for all to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());

-- ---------------------------------------------------------------------------
-- Make yourself an admin (run once, after signing up on the site):
--   update public.profiles set role = 'admin' where email = 'you@example.com';
-- ---------------------------------------------------------------------------
