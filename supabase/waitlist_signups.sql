-- Run this once in your Supabase project's SQL editor
-- (Dashboard -> SQL Editor -> New query -> paste -> Run).

create table if not exists public.waitlist_signups (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  contact text not null,        -- email or phone number, whichever they gave
  company text,                 -- optional for investors, expected for SMEs
  role text not null check (role in ('investor', 'sme')),
  created_at timestamptz not null default now()
);

-- Row Level Security: locked down by default. We add ONE narrow policy that
-- lets anyone submit the public waitlist form, but nobody (other than you,
-- via the Supabase dashboard or a service-role key) can read the list back
-- through the public API. That keeps signups from being scraped.
alter table public.waitlist_signups enable row level security;

drop policy if exists "Public can submit waitlist signups" on public.waitlist_signups;
create policy "Public can submit waitlist signups"
  on public.waitlist_signups
  for insert
  to anon
  with check (true);

-- No select/update/delete policy is created for `anon` on purpose.
-- View submissions from: Dashboard -> Table Editor -> waitlist_signups.
