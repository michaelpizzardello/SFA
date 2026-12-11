import sharp from 'sharp'
import { safeImageSource } from '@/lib/media/sources.mjs'
import { MAX_UPLOAD_PIXELS, VARIANT_EDGES } from '@/lib/media/limits.mjs'
import { byteBudgets, encodePreview, readBoundedStream } from '@/lib/media/upload'

export async function GET(request) {
  const params = new URL(request.url).searchParams
  const source = safeImageSource(params.get('url'))
  const edge = Number(params.get('w'))
  const index = VARIANT_EDGES.indexOf(edge)
  if (index === -1 || !source?.startsWith('https:') || !/\.gif$/i.test(new URL(source).pathname)) {
    return new Response(null, { status: 400 })
  }
  try {
    const upstream = await fetch(source, { redirect: 'error', signal: AbortSignal.timeout(6500), cache: 'no-store' })
    const maxBytes = 8 * 1024 * 1024
    if (!upstream.ok || !upstream.body || Number(upstream.headers.get('content-length')) > maxBytes) {
      await upstream.body?.cancel()
      return new Response(null, { status: 422 })
    }
    const chunks = await readBoundedStream(upstream.body, maxBytes, new Error('Oversize source'))
    const bytes = Buffer.concat(chunks)
    if (!/^(GIF87a|GIF89a)$/.test(bytes.toString('ascii', 0, 6))) return new Response(null, { status: 415 })
    const pipeline = sharp(bytes, { pages: 1, limitInputPixels: MAX_UPLOAD_PIXELS })
      .resize(edge, edge, { fit: 'inside', withoutEnlargement: true })
    const poster = await encodePreview(pipeline, byteBudgets[index])
    return new Response(new Uint8Array(poster), {
      headers: { 'Content-Type': 'image/webp', 'Cache-Control': 'public, max-age=3600, s-maxage=86400, stale-while-revalidate=604800' }
    })
  } catch {
    return new Response(null, { status: 422 })
  }
}
