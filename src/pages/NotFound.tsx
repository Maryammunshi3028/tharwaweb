import { Link } from 'react-router-dom'
import { SplitTitle } from '../components/platform/ui'
import { useSeo } from '../seo/seo'

export default function NotFound() {
  useSeo({ title: 'Page not found | TharwaQa', description: 'This page doesn’t exist.', path: '/404', noindex: true })
  return (
    <div className="mx-auto max-w-xl px-6 pt-44 pb-32 text-center">
      <p className="font-numeric text-7xl font-light text-brand-200">404</p>
      <SplitTitle light="Page" bold="not found" className="mt-4 text-3xl text-ink" />
      <p className="mt-3 text-smoke-300">The page you’re looking for doesn’t exist or has moved.</p>
      <Link to="/" className="btn-primary mt-8 inline-flex rounded-full px-6 py-3 text-sm font-semibold">
        Back to home
      </Link>
    </div>
  )
}
