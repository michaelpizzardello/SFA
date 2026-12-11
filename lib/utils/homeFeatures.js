import { compareISO } from './date'
import { matchesWindow } from './windows'

export function getHomeHeroRows(rows, today) {
  return rows
    .filter(({ exhibition, status }) => exhibition.imageUrl && (
      status === 'current' || (
        status === 'upcoming' && exhibition.featured &&
        matchesWindow(exhibition, 'opening-this-week', today)
      )
    ))
    .sort((a, b) =>
      Number(Boolean(b.exhibition.featured)) - Number(Boolean(a.exhibition.featured)) ||
      compareISO(b.exhibition.startDate, a.exhibition.startDate)
    )
    .slice(0, 6)
}
