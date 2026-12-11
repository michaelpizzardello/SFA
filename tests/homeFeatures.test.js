import { describe, expect, it } from 'vitest'
import { getHomeHeroRows } from '../lib/utils/homeFeatures'

const row = (id, startDate, status, featured = false, imageUrl = '/art.jpg') => ({
  status,
  exhibition: { id, startDate, endDate: '2026-10-24', featured, imageUrl }
})

describe('home exhibition features', () => {
  it('leads with the selected opening this week without listing all upcoming shows', () => {
    const rows = [
      row('current', '2026-09-19', 'current', true),
      row('selected', '2026-09-25', 'upcoming', true),
      row('unselected', '2026-09-26', 'upcoming'),
      row('next-week', '2026-09-30', 'upcoming', true)
    ]
    expect(getHomeHeroRows(rows, '2026-09-22').map(r => r.exhibition.id))
      .toEqual(['selected', 'current'])
    expect(rows.map(r => r.exhibition.id))
      .toEqual(['current', 'selected', 'unselected', 'next-week'])
  })

  it('keeps current image-led shows as fallback and excludes past or imageless features', () => {
    expect(getHomeHeroRows([
      row('past', '2026-09-01', 'past', true),
      row('no-image', '2026-09-25', 'upcoming', true, ''),
      row('current', '2026-09-18', 'current')
    ], '2026-09-22').map(r => r.exhibition.id)).toEqual(['current'])
  })
})
