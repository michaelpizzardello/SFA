import { getExhibitionSlug, getExhibitionStatus } from '../utils/exhibitions'
import { todayISOInSydney } from '../utils/date'

// Read the complete public catalogue here so a previously saved, finished exhibition stays accessible.
export function selectSavedCards({ exhibitions, galleries }, items, today = todayISOInSydney()) {
  const wantedExhibitions = new Set(items.filter(item => item.kind === 'exhibition').map(item => item.slug))
  const wantedGalleries = new Set(items.filter(item => item.kind === 'gallery').map(item => item.slug))
  const galleriesBySlug = new Map(galleries.map(gallery => [gallery.slug, gallery]))
  const summaries = new Map([...wantedGalleries].map(slug => [slug, { current: 0, upcoming: 0, past: 0 }]))
  const cards = []
  exhibitions.forEach((exhibition, order) => {
    const slug = getExhibitionSlug(exhibition)
    const summary = summaries.get(exhibition.gallerySlug)
    if (!summary && !wantedExhibitions.has(slug)) return
    const status = getExhibitionStatus(exhibition, today)
    if (summary) summary[status] += 1
    if (!wantedExhibitions.has(slug)) return
    const gallery = galleriesBySlug.get(exhibition.gallerySlug)
    const { id, artist, title, startDate, endDate, imageUrl } = exhibition
    cards.push({
      kind: 'exhibition', slug, order, status,
      exhibition: {
        id, slug, artist, title, startDate, endDate, imageUrl,
        galleryName: gallery?.name || exhibition.galleryName,
        location: gallery?.precinct || exhibition.location
      }
    })
  })
  galleries.forEach((gallery, order) => {
    if (!wantedGalleries.has(gallery.slug)) return
    const { id, slug, name, coverUrl, precinct, suburb } = gallery
    cards.push({ kind: 'gallery', slug, order, gallery: { id, slug, name, coverUrl, precinct, suburb }, summary: summaries.get(slug) })
  })
  return cards
}
