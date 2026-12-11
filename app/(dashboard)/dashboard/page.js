import Link from 'next/link'
import CardImage from '@/components/CardImage'
import ExhibitionList from '@/components/dashboard/ExhibitionList'
import { getOwnedGalleries, getGalleryExhibitions } from '@/lib/data/dashboard'

export const dynamic = 'force-dynamic'

export default async function DashboardOverview() {
  const { user, galleries } = await getOwnedGalleries('overview')

  if (!galleries.length) {
    return (
      <section className="dash-panel">
        <h1 className="page-head__title">No gallery linked yet</h1>
        <p className="empty-state">
          Your account ({user?.email}) isn&apos;t linked to a gallery yet. Ask the Sydney Art Finder team
          to connect your gallery, then refresh this page.
        </p>
      </section>
    )
  }

  const gallery = galleries[0]
  const { exhibitions, total, published } = await getGalleryExhibitions(gallery.id, { limit: 5 })
  const checklist = []
  if (!gallery.about) checklist.push({ label: 'Add an About description', href: '/dashboard/profile#about' })
  if (!gallery.cover_url && !gallery.logo_url) checklist.push({ label: 'Upload a cover image', href: '/dashboard/profile#images' })
  if (gallery.latitude == null || gallery.longitude == null) checklist.push({ label: 'Set your map location', href: '/dashboard/profile#location' })

  return (
    <section className="dash-panel dash-desk">
      <header className="dash-desk__head">
        <div>
          <h1 className="dash-desk__title">{gallery.name}</h1>
          {gallery.precinct && <p className="dash-desk__location">{gallery.precinct}</p>}
        </div>
        <Link className="btn btn--primary" href="/dashboard/exhibitions/new">Add exhibition</Link>
      </header>

      {galleries.length > 1 && (
        <p className="dash-hint">You manage {galleries.length} galleries. This dashboard currently edits {gallery.name}.</p>
      )}

      <div className="dash-desk__columns">
        <section className="dash-desk__programme" aria-labelledby="dashboard-exhibitions">
          <div className="dash-desk__section-head">
            <h2 id="dashboard-exhibitions">Exhibitions <span>{total}</span></h2>
            <Link className="action-link" href="/dashboard/exhibitions">View all<span aria-hidden="true"> →</span></Link>
          </div>
          {total > 0 ? (
            <>
              <p className="dash-desk__counts">{published} published · {total - published} draft{total - published === 1 ? '' : 's'}</p>
              <ExhibitionList exhibitions={exhibitions} />
            </>
          ) : <p className="empty-state">Your gallery has no exhibitions yet.</p>}
        </section>

        <aside className="dash-desk__profile" aria-labelledby="dashboard-profile">
          <div className="dash-desk__section-head">
            <h2 id="dashboard-profile">Gallery profile</h2>
            <Link className="action-link" href="/dashboard/profile" aria-label="Edit gallery profile">Edit</Link>
          </div>
          {gallery.cover_url && <CardImage variant="preview" className="dash-desk__cover" src={gallery.cover_url} />}
          {checklist.length ? (
            <ul className="dash-desk__tasks">
              {checklist.map(item => <li key={item.href}><Link href={item.href}>{item.label}<span aria-hidden="true">→</span></Link></li>)}
            </ul>
          ) : <p className="dash-desk__state">Profile complete</p>}
          <Link className="action-link dash-desk__public" href={`/gallery/${gallery.slug}`}>
            View public profile<span aria-hidden="true"> →</span>
          </Link>
        </aside>
      </div>
    </section>
  )
}
