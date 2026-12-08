/*
 * Runs after `vite build`. For every public page and every startup profile it writes
 * dist/<path>/index.html with that page's own <title>, description, canonical URL,
 * share tags and some real text + links inside #root, so search engines and link
 * previews see proper content without running JavaScript. React replaces that text
 * as soon as the app loads. It also writes dist/sitemap.xml.
 *
 * Startups come from Supabase (published listings only) when VITE_SUPABASE_URL and
 * VITE_SUPABASE_ANON_KEY are set — from the hosting provider's environment variables or
 * .env.local. Without them it falls back to the demo list in src/lib/demoData.ts.
 */
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const dist = join(root, 'dist')
const seo = JSON.parse(readFileSync(join(root, 'src/seo/routes.json'), 'utf8'))
const { site, routes } = seo
const template = readFileSync(join(dist, 'index.html'), 'utf8')

// Plain app shell for routes that aren't pre-built (dashboards, admin, onboarding, new
// startups). The host rewrites unknown paths to it; it is marked noindex because those
// pages are either private or get their real metadata once the app loads.
writeFileSync(
  join(dist, 'app.html'),
  template
    .replace(/<!--seo:start[\s\S]*?<!--seo:end-->/, '<title>TharwaQa</title> <meta name="robots" content="noindex" />')
    .replace('<!--prerender-->', ''),
)

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
const abs = (path) => site.url + (path === '/' ? '/' : path)

function readDemoStartups() {
  // Normalise Windows line endings so the field patterns below match.
  const src = readFileSync(join(root, 'src/lib/demoData.ts'), 'utf8').split(String.fromCharCode(13)).join('')
  const field = (chunk, name) => {
    const m = chunk.match(new RegExp(`\\n    ${name}:\\s*(?:\\n\\s*)?(['"])([\\s\\S]*?)\\1,`))
    return m ? m[2].replace(/\\'/g, "'") : ''
  }
  return src
    .split(/\n  \{\n/)
    .slice(1)
    .map((c) => `
${c}`) // the split swallows the newline before the first field
    .map((chunk) => ({
      slug: field(chunk, 'slug'),
      name: field(chunk, 'name'),
      tagline: field(chunk, 'tagline'),
      description: field(chunk, 'description'),
      sector: field(chunk, 'sector'),
      city: field(chunk, 'city'),
      country: field(chunk, 'country'),
      foundedYear: (chunk.match(/\n    foundedYear: (\d+)/) || [])[1] || '',
    }))
    .filter((s) => s.slug && s.name)
}

const navLinks = [
  ['/opportunities', 'Explore startups'],
  ['/how-it-works', 'How it works'],
  ['/investors', 'For investors'],
  ['/startups', 'For founders'],
  ['/sharia', 'Sharia & compliance'],
  ['/about', 'About'],
  ['/faq', 'FAQ'],
  ['/signup', 'Register'],
]

function render(path, { title, description, heading, body = '', jsonLd }) {
  const url = abs(path)
  const image = site.url + site.image
  const head = [
    `<title>${esc(title)}</title>`,
    `<meta name="description" content="${esc(description)}" />`,
    `<meta name="robots" content="index, follow" />`,
    `<link rel="canonical" href="${url}" />`,
    `<meta property="og:title" content="${esc(title)}" />`,
    `<meta property="og:description" content="${esc(description)}" />`,
    `<meta property="og:url" content="${url}" />`,
    `<meta property="og:image" content="${image}" />`,
    `<meta name="twitter:title" content="${esc(title)}" />`,
    `<meta name="twitter:description" content="${esc(description)}" />`,
    `<meta name="twitter:image" content="${image}" />`,
    jsonLd ? `<script type="application/ld+json" id="page-jsonld">${JSON.stringify(jsonLd)}</script>` : '',
  ]
    .filter(Boolean)
    .join('\n    ')

  const content = `
      <div style="font-family:system-ui,sans-serif;max-width:960px;margin:0 auto;padding:32px 24px;color:#1c2742">
        <nav aria-label="Main"><a href="/">TharwaQa</a> · ${navLinks.map(([h, l]) => `<a href="${h}">${esc(l)}</a>`).join(' · ')}</nav>
        <main>
          <h1>${esc(heading)}</h1>
          <p>${esc(description)}</p>
          ${body}
        </main>
      </div>`

  let html = template.replace(/<!--seo:start[\s\S]*?<!--seo:end-->/, head)
  html = html.replace('<!--prerender-->', content)
  if (html === template) throw new Error('index.html markers not found — check <!--seo:start--> and <!--prerender-->')

  const file = path === '/' ? join(dist, 'index.html') : join(dist, path.slice(1), 'index.html')
  mkdirSync(dirname(file), { recursive: true })
  writeFileSync(file, html)
}

/** Reads KEY=value pairs from .env.local / .env without overriding real environment variables. */
function loadEnvFiles() {
  for (const name of ['.env.local', '.env']) {
    let text
    try {
      text = readFileSync(join(root, name), 'utf8')
    } catch {
      continue
    }
    for (const line of text.split(String.fromCharCode(10))) {
      const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*?)\s*$/)
      if (m && process.env[m[1]] === undefined) process.env[m[1]] = m[2].replace(/^['"]|['"]$/g, '')
    }
  }
}

async function readSupabaseStartups() {
  loadEnvFiles()
  const url = process.env.VITE_SUPABASE_URL
  const key = process.env.VITE_SUPABASE_ANON_KEY
  if (!url || !key) return null
  const fields = 'slug,name,tagline,description,sector,city,country,founded_year,website'
  const res = await fetch(`${url}/rest/v1/startups?select=${fields}&status=eq.published&order=name`, {
    headers: { apikey: key, Authorization: `Bearer ${key}` },
  })
  if (!res.ok) throw new Error(`seo-build: Supabase returned ${res.status} — ${await res.text()}`)
  const rows = await res.json()
  return rows.map((r) => ({
    slug: r.slug,
    name: r.name,
    tagline: r.tagline ?? '',
    description: r.description ?? '',
    sector: r.sector ?? '',
    city: r.city ?? '',
    country: r.country ?? 'Qatar',
    foundedYear: r.founded_year ? String(r.founded_year) : '',
    website: r.website ?? undefined,
  }))
}

const fromSupabase = await readSupabaseStartups()
const startups = fromSupabase ?? readDemoStartups()
const source = fromSupabase ? 'Supabase (published)' : 'demo data'
const startupList = `<h2>Startups on TharwaQa</h2><ul>${startups
  .map((s) => `<li><a href="/opportunities/${s.slug}">${esc(s.name)}</a> — ${esc(s.tagline)}</li>`)
  .join('')}</ul>`

for (const [path, r] of Object.entries(routes)) {
  const withList = path === '/' || path === '/opportunities'
  render(path, { ...r, body: withList ? startupList : '' })
}

for (const s of startups) {
  const description = `${s.tagline} Shariah-screened ${s.sector.toLowerCase()} startup in ${s.city}, ${s.country} — see its halal score, SDG impact and connect with the founders.`
  render(`/opportunities/${s.slug}`, {
    title: `${s.name} – ${s.sector} startup in ${s.city} | TharwaQa`,
    description,
    heading: s.name,
    body: `<p>${esc(s.description)}</p><p><a href="/opportunities">See all startups</a></p>`,
    jsonLd: {
      '@context': 'https://schema.org',
      '@type': 'Organization',
      name: s.name,
      description: s.description,
      ...(s.foundedYear ? { foundingDate: s.foundedYear } : {}),
      address: { '@type': 'PostalAddress', addressLocality: s.city, addressCountry: s.country },
      ...(s.website ? { url: s.website } : {}),
    },
  })
}

// Sitemap: every public page (sign-in is useful but not worth listing) plus startup profiles.
const today = new Date().toISOString().slice(0, 10)
const urls = [
  ...Object.entries(routes)
    .filter(([p]) => p !== '/login')
    .map(([p, r]) => ({ loc: abs(p), priority: r.priority ?? '0.5' })),
  ...startups.map((s) => ({ loc: abs(`/opportunities/${s.slug}`), priority: '0.7' })),
]
writeFileSync(
  join(dist, 'sitemap.xml'),
  `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((u) => `  <url>\n    <loc>${u.loc}</loc>\n    <lastmod>${today}</lastmod>\n    <priority>${u.priority}</priority>\n  </url>`).join('\n')}
</urlset>
`,
)

console.log(`seo-build: ${Object.keys(routes).length} pages + ${startups.length} startup profiles from ${source} pre-built, sitemap with ${urls.length} URLs`)
