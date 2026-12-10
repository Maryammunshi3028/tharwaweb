# TharwaQa — Phase 1 platform

Sharia-first platform connecting Qatar's local startups and SMEs with ethical investors.
Phase 1 is discovery, matching and introductions only — **no payments or fund movement**.

- **Live site:** https://tharwaqa.com
- **Admin dashboard:** https://tharwaqa.com/admin
- **Code:** https://github.com/Maryammunshi3028/tharwaweb (branch `main`)
- **Hosting:** Vercel — every push to `main` goes live automatically
- **Database & accounts:** Supabase project `ffubvdarpjlzkpdeluky`

## What's in it

| Area | Where |
|---|---|
| Front page (hero, live startups with SDG / Shariah / Maqasid filters, quick view, Connect now) | `src/pages/Home.tsx` |
| Startup directory and startup profile pages | `src/pages/Opportunities.tsx`, `src/pages/OpportunityDetail.tsx` |
| For investors / For founders / Legal / 404 | `src/pages/Audiences.tsx`, `src/pages/Legal.tsx`, `src/pages/NotFound.tsx` |
| Original content pages (How it works, About, Sharia, FAQ, News) | `src/pages/*.tsx`, `src/sections/` |
| Sign-up and sign-in | `src/pages/auth/` |
| Investor preference wizard and startup listing wizard | `src/pages/onboarding/` |
| Investor and startup dashboards | `src/pages/dashboard/` |
| **Admin dashboard** (overview, review queue, startup editor, users, interests) | `src/pages/admin/` |
| Shared platform UI (cards, quick view, app shell, wizard, badges) | `src/components/platform/` |
| Data layer — Supabase, with a browser-only demo mode when no keys are set | `src/lib/api.ts` |
| Shariah / SDG / Maqasid lists and match scoring | `src/lib/taxonomy.ts`, `src/lib/matching.ts` |
| Demo startups (all fictional) | `src/lib/demoData.ts` |
| Sign-in state | `src/context/AuthContext.tsx` |
| Page titles and descriptions for Google | `src/seo/routes.json` |
| Colours, fonts, card and button styles | `src/index.css`, `index.html` |
| Database tables and access rules | `supabase/platform_schema.sql` |
| Load the demo startups into Supabase | `supabase/seed_demo_startups.sql` |
| Build step: Google-ready pages + sitemap | `scripts/seo-build.mjs` |
| Google launch checklist | `docs/GOOGLE-LAUNCH.md` |

## Run it on a computer

1. Install **Node.js 22 or newer** from https://nodejs.org.
2. In this folder, install packages once:
   ```
   npm install
   ```
3. Copy `.env.example` to a new file named `.env.local` and fill in the two Supabase values
   (Supabase → Project Settings → API). Without this file the site runs in demo mode,
   with data saved only in your browser.
4. Start it:
   ```
   npm run dev
   ```
   and open http://localhost:5173

`npm run build` creates the production version in `dist/` (Vercel runs this for you).

## Set up from scratch (new Supabase project or new hosting)

1. **Supabase:** create a project, then in **SQL Editor** run `supabase/platform_schema.sql`.
   Optionally run `supabase/seed_demo_startups.sql` for the 14 demo startups.
2. **Supabase → Authentication → URL Configuration:** Site URL `https://tharwaqa.com`;
   Redirect URLs `https://tharwaqa.com/**` (and `http://localhost:5173/**` for local work).
3. **Vercel:** import the GitHub repo, framework **Vite**, and add the environment variables
   `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`. Add the domain under Settings → Domains.
4. **Make someone admin:** they sign up on the site, then in the SQL Editor run
   ```sql
   update public.profiles set role = 'admin' where email = 'their@email.com';
   ```

## Day-to-day

- **Add, edit, approve or feature startups:** admin dashboard → Startups / Review queue.
- **New startups on Google:** they appear on the site instantly; redeploy on Vercel
  (Deployments → ⋯ → Redeploy) to add them to the sitemap.
- **Change page text or design:** edit the files above, commit and push to `main`.
