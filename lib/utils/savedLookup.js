export const SAVED_BATCH_SIZE = 50

export function validSavedBatch(items) {
  return Array.isArray(items) && items.length > 0 && items.length <= SAVED_BATCH_SIZE && items.every(item =>
    item && (item.kind === 'exhibition' || item.kind === 'gallery') && typeof item.slug === 'string' && item.slug.length > 0
  )
}
