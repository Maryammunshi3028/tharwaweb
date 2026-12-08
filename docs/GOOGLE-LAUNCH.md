# Getting TharwaQa onto Google (with sitelinks)

Sitelinks — the sub-links under a result, like *Explore startups*, *For founders*, *FAQ* —
are chosen automatically by Google. Nobody can switch them on. The site is now built to
earn them; these are the steps that only you can do.

## What's already done in the code

- Every public page has its own title and description (`src/seo/routes.json` — edit wording there).
- Every startup gets its own page title, description and Google "Organization" data.
- `npm run build` writes `dist/sitemap.xml` and a ready-made HTML page for each public URL
  and each startup, with real text inside, so Google doesn't need to run JavaScript to read it.
- `robots.txt` keeps dashboards, admin and onboarding out of Google.
- Share image `public/og-image.png` (1200×630) for WhatsApp, LinkedIn, X previews.
- Hosting rewrites for Vercel (`vercel.json`) and Netlify (`public/_redirects`).

## 1. Put the site live on tharwaqa.com (day 1)

1. Push the code to GitHub.
2. Go to **vercel.com** → *Add New → Project* → import `tharwaweb`.
   Vercel detects Vite. Build command `npm run build`, output folder `dist`.
3. Add environment variables `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` once Supabase is set up.
4. *Settings → Domains* → add `tharwaqa.com` and `www.tharwaqa.com`, then copy the DNS
   records Vercel shows into your domain registrar. Choose **tharwaqa.com** as the main domain
   (www redirects to it) — the site's canonical links all use that.

If you use a different domain, change `"url"` in `src/seo/routes.json`, the URLs in
`index.html` and `public/robots.txt`, then rebuild.

## 2. Tell Google the site exists (day 1)

1. Go to **search.google.com/search-console** → *Add property* → **Domain** → `tharwaqa.com`.
2. Verify by adding the TXT record it gives you at your registrar (takes minutes to a few hours).
3. *Sitemaps* → enter `sitemap.xml` → **Submit**.
4. *URL inspection* → paste `https://tharwaqa.com/` → **Request indexing**.
   Repeat for `/opportunities`, `/investors`, `/startups`, `/sharia`, `/how-it-works`, `/faq`.
5. Also add the site to **Bing Webmaster Tools** (bing.com/webmasters → import from Google). One click.

## 3. Make "TharwaQa" a recognised name (weeks 1–8)

Sitelinks show up for searches of your *brand name*. Google needs to see that name is real:

- **Google Business Profile** (business.google.com) for TharwaQa in Doha — same name, website, logo.
- **LinkedIn company page**, Instagram, X/TikTok — all with the exact name *TharwaQa* and a link to tharwaqa.com.
  Then add those profile URLs to the `"sameAs": []` list in `index.html` and rebuild.
- Ask partners to link to you: QDB / QFTH programme pages, university entrepreneurship clubs,
  incubators, news articles, founders listed on the platform ("Find us on TharwaQa").
- Use the name consistently: always **TharwaQa** (not sometimes "Tharwa Qa" or "Tharwa Capital").

## 4. Keep the structure clean (ongoing)

- Keep the top menu stable — Google mostly picks sitelinks from it.
- Don't create several pages with near-identical titles.
- Every build pulls the **published** startups from Supabase, so each one gets its own
  Google-friendly page and a sitemap entry. A new startup you publish in the admin dashboard
  is live on the site instantly, but only joins the sitemap at the next build — redeploy on
  Vercel after adding a batch (*Deployments → ⋯ → Redeploy*), or ask for a daily auto-rebuild.

## 5. Check progress (monthly)

- Search Console → *Pages*: everything public should be "Indexed".
- Search Console → *Performance*: watch clicks for the query "tharwaqa".
- Search `site:tharwaqa.com` on Google to see what's indexed.
- Test a link preview at **opengraph.xyz** or by pasting the link in WhatsApp.
- Test Google's view of a page at **search.google.com/test/rich-results**.

Expect the main result within days of indexing; sitelinks typically appear weeks to a few
months later, once people are searching for "TharwaQa" and clicking through.
