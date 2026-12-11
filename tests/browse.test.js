import { describe, expect, it } from 'vitest'
import { browseExhibitions, browseGalleries } from '../lib/data/browse'

describe('public browse payloads', () => {
  it('keeps Saturday in the Sunday weekend filter, upcoming and undated records, and searchable descriptions', () => {
    const exhibitions = [
      { id: 'old', startDate: '2026-12-10', endDate: '2026-12-11' },
      { id: 'sat', startDate: '2026-12-12', summary: 'Text to search', imageUrl: '/images/test.jpg' },
      { id: 'future', startDate: '2027-01-01' }, { id: 'undated' }
    ]
    const list = browseExhibitions(exhibitions, { today: '2026-12-13' })
    expect(list.map(row => row.id)).toEqual(['sat', 'future', 'undated'])
    expect(list[0]).toMatchObject({ summary: 'Text to search', imageUrl: '/images/test.jpg' })
    const pins = browseExhibitions(exhibitions, { today: '2026-12-13', map: true })
    expect(pins[0]).not.toHaveProperty('imageUrl')
  })

  it('sends map coordinates only where needed, and keeps profile biographies on profiles', () => {
    const gallery = { id: '1', slug: 's', latitude: -33, longitude: 151, about: 'Biography' }
    expect(browseGalleries([gallery])[0]).not.toHaveProperty('latitude')
    const [pin] = browseGalleries([gallery], { map: true })
    expect(pin).toMatchObject({ latitude: -33, longitude: 151 })
    expect(pin).not.toHaveProperty('about')
  })
})
