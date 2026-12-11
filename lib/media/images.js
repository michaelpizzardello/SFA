import { bucketPath, safeImageSource, storageOrigin } from './sources.mjs'
import { VARIANT_EDGES } from './limits.mjs'

const slots = {
  thumb: { widths: [64, 128], sizes: '64px' },
  preview: { widths: [256, 480, 640], sizes: '(max-width: 480px) 80vw, 320px' },
  card: { widths: [256, 384, 480, 640, 960], sizes: '(min-width: 1280px) 25vw, (min-width: 768px) 33vw, 50vw' },
  cover: { widths: [384, 640, 960, 1280, 1600], sizes: '(min-width: 1280px) 1200px, 100vw' },
  detail: { widths: [384, 640, 960, 1280, 1600], sizes: '(min-width: 1024px) 720px, 100vw' },
  feature: { widths: [256, 384, 480, 640, 960, 1280], sizes: '(min-width: 1280px) 486px, (min-width: 900px) 40vw, 54vw' },
  companion: { widths: [256, 384, 480, 640, 960], sizes: '(min-width: 1280px) 340px, (min-width: 900px) 26vw, 38vw' }
}

// New uploads have prebuilt, immutable posters. Legacy catalogue images are resized by Next.
export function getImageProps(value, variant = 'card') {
  const source = safeImageSource(value)
  if (!source) return {}
  const slot = slots[variant] || slots.card
  let candidates
  const stored = storageOrigin && source.startsWith(storageOrigin + bucketPath) &&
    source.match(/^(.*\/gallery\/[\w-]+\/media\/[\w-]+\/)original-([1-9]\d{0,3})x([1-9]\d{0,3})\.(?:jpg|png|webp|gif)$/)
  if (stored) {
    const [, folder, width, height] = stored
    const longEdge = Math.max(Number(width), Number(height))
    const edges = [...new Set(VARIANT_EDGES.map(edge => Math.min(longEdge, edge)))]
    candidates = []
    for (const edge of edges) {
      const w = Math.max(1, Math.round(Number(width) * edge / longEdge))
      if (candidates.at(-1)?.w !== w) candidates.push({ url: folder + edge + '.webp', w })
      if (edge >= slot.widths.at(-1)) break
    }
  } else if (source.startsWith('https:') && /\.gif$/i.test(new URL(source).pathname)) {
    // Next passes animated GIFs through as originals. Serve a first frame while browsing.
    candidates = []
    for (const edge of VARIANT_EDGES) {
      candidates.push({ url: '/api/media/poster?url=' + encodeURIComponent(source) + '&w=' + edge, w: edge })
      if (edge >= slot.widths.at(-1)) break
    }
  } else {
    candidates = slot.widths.map(w => ({ url: '/_next/image?url=' + encodeURIComponent(source) + '&w=' + w + '&q=75', w }))
  }
  const fallback = candidates.find(candidate => candidate.w >= slot.widths[0]) || candidates.at(-1)
  return {
    src: fallback.url,
    sizes: slot.sizes,
    srcSet: candidates.map(({ url, w }) => url + ' ' + w + 'w').join(', ')
  }
}
