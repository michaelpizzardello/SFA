import { describe, expect, it } from 'vitest'
import { selectSavedCards } from '../lib/data/savedCards'
import { SAVED_BATCH_SIZE, validSavedBatch } from '../lib/utils/savedLookup'

const past = { id: 'old-show', gallerySlug: 'one', title: 'Earlier show', endDate: '2026-08-01', summary: 'Long detail copy' }
const catalogue = {
  galleries: [{ id: '1', slug: 'one', name: 'Gallery One', precinct: 'Glebe', about: 'Long profile copy' }],
  exhibitions: [past, { id: 'unsaved', gallerySlug: 'one', startDate: '2026-12-01', endDate: '2026-12-31' }]
}

describe('saved catalogue lookups', () => {
  it('resolves older public shows and counts all shows for a saved gallery', () => {
    const [exhibition, gallery] = selectSavedCards(catalogue, [
      { kind: 'exhibition', slug: 'old-show' }, { kind: 'gallery', slug: 'one' }
    ], '2026-12-11')
    expect(exhibition.exhibition).toMatchObject({ id: 'old-show', galleryName: 'Gallery One', location: 'Glebe' })
    expect(exhibition.status).toBe('past')
    expect(exhibition.exhibition).not.toHaveProperty('summary')
    expect(gallery.gallery).not.toHaveProperty('about')
    expect(gallery.summary).toEqual({ current: 1, upcoming: 0, past: 1 })
  })

  it('returns only the requested kind, omits missing saves, and bounds each lookup', () => {
    expect(selectSavedCards(catalogue, [{ kind: 'gallery', slug: 'old-show' }])).toEqual([])
    const item = { kind: 'exhibition', slug: 'old-show' }
    expect(validSavedBatch([item])).toBe(true)
    expect(validSavedBatch(Array(SAVED_BATCH_SIZE + 1).fill(item))).toBe(false)
    for (const bad of [[], null, [null], [{ ...item, slug: '' }], [{ ...item, kind: 'private' }]]) {
      expect(validSavedBatch(bad)).toBe(false)
    }
  })
})
