# Wiring up the waitlist form to Supabase

The "Join the waitlist" modal is already coded to submit to Supabase — you just need
to create the project and plug in two keys. Takes about 5 minutes.

## 1. Create a Supabase project

1. Go to [supabase.com](https://supabase.com) and sign up / log in (free tier is enough for this).
2. Click **New project**. Pick any name/region, set a database password (save it somewhere — you likely won't need it day-to-day, but you'll want it if you ever connect a DB tool directly).
3. Wait ~1-2 minutes for it to finish provisioning.

## 2. Create the table

1. In your project, open **SQL Editor** (left sidebar) → **New query**.
2. Copy the contents of [`supabase/waitlist_signups.sql`](./waitlist_signups.sql) from this repo, paste it in, and click **Run**.
3. This creates a `waitlist_signups` table with Row Level Security on — the public can *submit* the form, but nobody can read the list back through the public API. Only you can see it, via the dashboard.

## 3. Get your API keys

1. Go to **Project Settings** (gear icon) → **API**.
2. Copy the **Project URL** and the **`anon` `public`** key (NOT the `service_role` key — that one must never go in frontend code).

## 4. Add them to your project

Create a file named `.env.local` in the project root (same folder as `package.json`) — it's already gitignored, so it won't get committed:

```
VITE_SUPABASE_URL=https://your-project-ref.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-public-key
```

Restart the dev server (`npm run dev`) after adding this — Vite only reads `.env.local` on startup.

For your live deployment (Vercel, Netlify, etc.), add the same two variables in that platform's environment variable settings.

## 5. Viewing signups

Dashboard → **Table Editor** → `waitlist_signups`. Every submission (name, contact, company, role, timestamp) lands here. You can export as CSV from that same screen, or connect a tool like Zapier/Make to that table later if you want automatic notifications (e.g. email yourself on every new signup) — Supabase supports database webhooks for that under **Database → Webhooks**.

## What happens if you skip this

The form still works without these steps — it just logs the submission to the browser console instead of saving it anywhere, and tells the user their submission couldn't be saved right now. Nothing crashes, but you won't capture real signups until the keys are in place.

## Platform tables (accounts, startup listings, expressions of interest)

Until the keys above are set, the site runs in **demo mode**: accounts and listings live only in
the visitor's browser, seeded with ten fictional startups. To switch to real data:

1. In the SQL Editor, run [`supabase/platform_schema.sql`](./platform_schema.sql). It creates
   `profiles`, `startups`, `startup_contacts`, `interests` and `saved_startups`, all with Row Level
   Security: published listings are public, founder contact details are only readable by investors
   who have expressed interest, and only admins can publish a listing or set its Shariah status.
2. Add the two keys to `.env.local` (step 4 above) and restart `npm run dev`.
3. Sign up on the site with your own email, then make yourself an admin in the SQL Editor:
   `update public.profiles set role = 'admin' where email = 'you@example.com';`
4. Optional: under **Authentication → URL Configuration**, set the Site URL to your domain so
   confirmation emails link back to `/login`.
