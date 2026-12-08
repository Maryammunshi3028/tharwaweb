/*
 * Search & share metadata. One source of truth (routes.json) feeds both the live app
 * (useSeo / RouteSeo) and the build step (scripts/seo-build.mjs) that writes the
 * sitemap and pre-built HTML for crawlers.
 */
import { useEffect } from 'react'
import seo from './routes.json'

export const SITE = seo.site

export interface SeoData {
  title: string
  description: string
  path: string
  image?: string
  noindex?: boolean
  /** Extra JSON-LD for this page (e.g. a startup's Organization entry). */
  jsonLd?: Record<string, unknown>
}

const routes = seo.routes as Record<string, { title: string; description: string }>

export function routeSeo(path: string): SeoData | null {
  const r = routes[path]
  return r ? { ...r, path } : null
}

export function isPrivatePath(path: string) {
  return seo.private.some((p) => path === p || path.startsWith(`${p}/`))
}

function setMeta(attr: 'name' | 'property', key: string, value: string) {
  let el = document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`)
  if (!el) {
    el = document.createElement('meta')
    el.setAttribute(attr, key)
    document.head.appendChild(el)
  }
  el.content = value
}

function setCanonical(href: string) {
  let el = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]')
  if (!el) {
    el = document.createElement('link')
    el.rel = 'canonical'
    document.head.appendChild(el)
  }
  el.href = href
}

function setPageJsonLd(data?: Record<string, unknown>) {
  document.getElementById('page-jsonld')?.remove()
  if (!data) return
  const el = document.createElement('script')
  el.type = 'application/ld+json'
  el.id = 'page-jsonld'
  el.textContent = JSON.stringify(data)
  document.head.appendChild(el)
}

export function applySeo(d: SeoData) {
  const url = SITE.url + (d.path === '/' ? '/' : d.path)
  const image = (d.image ?? SITE.image).startsWith('http') ? (d.image ?? SITE.image) : SITE.url + (d.image ?? SITE.image)
  document.title = d.title
  setMeta('name', 'description', d.description)
  setMeta('name', 'robots', d.noindex ? 'noindex, nofollow' : 'index, follow')
  setCanonical(url)
  setMeta('property', 'og:title', d.title)
  setMeta('property', 'og:description', d.description)
  setMeta('property', 'og:url', url)
  setMeta('property', 'og:image', image)
  setMeta('name', 'twitter:title', d.title)
  setMeta('name', 'twitter:description', d.description)
  setMeta('name', 'twitter:image', image)
  setPageJsonLd(d.jsonLd)
}

/** Page-level override, e.g. a startup's own title and description. */
export function useSeo(d: SeoData | null) {
  const key = d ? JSON.stringify(d) : ''
  useEffect(() => {
    if (d) applySeo(d)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key])
}

export function startupSeo(s: {
  name: string
  tagline: string
  description: string
  slug: string
  city: string
  country: string
  sector: string
  foundedYear: number
  website?: string
}): SeoData {
  const desc = `${s.tagline} Shariah-screened ${s.sector.toLowerCase()} startup in ${s.city}, ${s.country} — see its halal score, SDG impact and connect with the founders.`
  return {
    title: `${s.name} – ${s.sector} startup in ${s.city} | TharwaQa`,
    description: desc.length > 300 ? `${desc.slice(0, 297)}…` : desc,
    path: `/opportunities/${s.slug}`,
    jsonLd: {
      '@context': 'https://schema.org',
      '@type': 'Organization',
      name: s.name,
      description: s.description,
      foundingDate: String(s.foundedYear),
      address: { '@type': 'PostalAddress', addressLocality: s.city, addressCountry: s.country },
      ...(s.website ? { url: s.website } : {}),
    },
  }
}
