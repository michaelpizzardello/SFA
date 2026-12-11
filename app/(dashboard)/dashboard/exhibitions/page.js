import Link from 'next/link'
import { redirect } from 'next/navigation'
import ExhibitionList from '@/components/dashboard/ExhibitionList'
import { EXHIBITIONS_PER_PAGE, getOwnedGalleries, getGalleryExhibitions } from '@/lib/data/dashboard'

export const dynamic = 'force-dynamic'
const listUrl = '/dashboard/exhibitions'
const pageUrl = (page) => page === 1 ? listUrl : `${listUrl}?page=${page}`

export default async function DashboardExhibitionsPage({ searchParams }) {
  const [{ galleries }, params] = await Promise.all([getOwnedGalleries(), searchParams])
  if (!galleries.length) {
    return <section className="dash-panel"><p className="empty-state">No gallery is linked to your account yet.</p></section>
  }
  const requested = Number(params?.page)
  const page = Number.isSafeInteger(requested) && requested > 0 && requested < 10_000_000 ? requested : 1
  const { exhibitions, total, published, outOfRange } = await getGalleryExhibitions(galleries[0].id, { page })
  if (outOfRange || (page > 1 && !exhibitions.length)) redirect(listUrl)
  const last = Math.ceil(total / EXHIBITIONS_PER_PAGE)

  return (
    <section className="dash-panel">
      <div className="page-head dash-page-head">
        <div className="page-head__main">
          <h1 className="page-head__title">Exhibitions</h1>
          <p className="page-head__sub">{total} total · {published} published</p>
        </div>
        <Link className="btn btn--primary" href={`${listUrl}/new`}>Add exhibition</Link>
      </div>
      {exhibitions.length ? (
        <ExhibitionList exhibitions={exhibitions} allowPublishing />
      ) : <p className="empty-state">Your gallery has no exhibitions yet.</p>}
      {last > 1 && (
        <nav className="dash-pages" aria-label="Exhibition pages">
          <span className="table__fact">Page {page} of {last}</span>
          {page > 1 && <Link className="btn btn--text" href={pageUrl(page - 1)}>Previous</Link>}
          {page < last && <Link className="btn btn--text" href={pageUrl(page + 1)}>Next</Link>}
        </nav>
      )}
    </section>
  )
}
