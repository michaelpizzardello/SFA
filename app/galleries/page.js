import GalleriesPageClient from '../../components/GalleriesPageClient'
import { getGalleryDirectoryData } from '../../lib/utils/filters'
import { loadSiteData } from '../../lib/data/loadData'
import { normalizeQueryString, normalizeSort } from '../../lib/utils/map'

export const dynamic = 'force-dynamic'

export default async function GalleriesPage({ searchParams }) {
  const params = (await searchParams) || {}
  const data = await loadSiteData()

  const initialFilters = {
    search: normalizeQueryString(params.search),
    precinct: normalizeQueryString(params.precinct, 'all') || 'all',
    sort: normalizeSort(normalizeQueryString(params.sort))
  }

  const galleries = getGalleryDirectoryData(data.galleries, data.exhibitions).map(({ gallery, summary }) => {
    const { id, slug, name, suburb, precinct, address, coverUrl } = gallery
    return { id, slug, name, suburb, precinct, address, coverUrl, summary }
  })

  return (
    <GalleriesPageClient galleries={galleries} initialFilters={initialFilters} />
  )
}
