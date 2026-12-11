import { getExhibitionStatus } from '../utils/exhibitions'
import { todayISOInSydney } from '../utils/date'
import { windowPredicate } from '../utils/windows'

// Only send the records these interactive screens can show. Keep Saturday
// exhibitions in Sunday's weekend view, even when their status is now past.
export function browseExhibitions(exhibitions, { map = false, today = todayISOInSydney() } = {}) {
  const onWeekend = windowPredicate('this-weekend', today)
  return exhibitions
    .filter(exhibition => getExhibitionStatus(exhibition, today) !== 'past' || onWeekend(exhibition))
    .map(({ id, slug, title, artist, startDate, endDate, openingDate, gallerySlug, galleryName, location,
      summary, openingInformation, imageUrl }) => ({
      id, slug, title, artist, startDate, endDate, openingDate, gallerySlug, galleryName, location,
      summary, ...(map ? { openingInformation } : { imageUrl })
    }))
}

export function browseGalleries(galleries, { map = false } = {}) {
  return galleries.map(({ id, slug, name, precinct, suburb, address, latitude, longitude }) => ({
    id, slug, name, precinct, suburb, ...(map ? { address, latitude, longitude } : {})
  }))
}
