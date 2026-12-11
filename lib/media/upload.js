import sharp from 'sharp'
import { MAX_UPLOAD_BYTES, MAX_UPLOAD_PIXELS, VARIANT_EDGES } from './limits.mjs'

const formats = {
  jpeg: { ext: 'jpg', type: 'image/jpeg' },
  png: { ext: 'png', type: 'image/png' },
  webp: { ext: 'webp', type: 'image/webp' },
  gif: { ext: 'gif', type: 'image/gif' }
}
export const byteBudgets = [16, 120, 380, 800].map(kib => kib * 1024)

export class MediaError extends Error {
  constructor(message, status = 400) {
    super(message)
    this.status = status
  }
}

export async function readBoundedStream(stream, maxRequest, error) {
  // Bound chunked requests as well as ordinary browser multipart uploads.
  const reader = stream.getReader()
  const chunks = []
  let total = 0
  try {
    while (true) {
      const { done, value } = await reader.read()
      if (done) break
      total += value.byteLength
      if (total > maxRequest) {
        await reader.cancel()
        throw error
      }
      chunks.push(value)
    }
  } finally {
    reader.releaseLock()
  }
  return chunks
}

export async function readUploadForm(request) {
  const contentType = request.headers.get('content-type') || ''
  if (!contentType.startsWith('multipart/form-data;') || !request.body) {
    throw new MediaError('Choose an image to upload.')
  }
  const maxRequest = MAX_UPLOAD_BYTES + 16 * 1024
  const tooLarge = () => new MediaError('Choose an image of 4 MB or less.', 413)
  if (Number(request.headers.get('content-length')) > maxRequest) throw tooLarge()
  const chunks = await readBoundedStream(request.body, maxRequest, tooLarge())
  try {
    return await new Response(new Blob(chunks), { headers: { 'content-type': contentType } }).formData()
  } catch {
    throw new MediaError('The upload could not be read. Choose the file again.')
  }
}

export async function encodePreview(input, maxBytes) {
  let data
  for (const quality of [78, 60, 40, 25]) {
    data = await input.clone().webp({ quality, alphaQuality: quality }).toBuffer()
    if (data.length <= maxBytes) break
  }
  if (data.length > maxBytes) {
    throw new MediaError('This image is too detailed for a web preview. Upload a smaller copy.')
  }
  return data
}

export async function prepareImage(buffer) {
  if (!buffer.length || buffer.length > MAX_UPLOAD_BYTES) {
    throw new MediaError('Choose an image of 4 MB or less.', 413)
  }
  let metadata
  try {
    metadata = await sharp(buffer, { limitInputPixels: false }).metadata()
  } catch {
    throw new MediaError('Choose a valid JPEG, PNG, WebP or GIF.')
  }
  const format = formats[metadata.format]
  if (!format) throw new MediaError('Choose a JPEG, PNG, WebP or GIF.')
  if (metadata.width * metadata.height > MAX_UPLOAD_PIXELS || Math.max(metadata.width, metadata.height) > 16384) {
    throw new MediaError('Resize the image to 32 megapixels or less, with each side under 16,385 pixels.')
  }

  let master
  try {
    // Decode once. Display copies use the first frame and honour EXIF orientation.
    master = await sharp(buffer, { limitInputPixels: MAX_UPLOAD_PIXELS, pages: 1 })
      .autoOrient().resize(1600, 1600, { fit: 'inside', withoutEnlargement: true })
      .toColourspace('srgb').raw().toBuffer({ resolveWithObject: true })
  } catch {
    throw new MediaError('This image could not be decoded. Export a new copy and try again.')
  }

  const { width, height, channels } = master.info
  const longEdge = Math.max(width, height)
  const variants = []
  for (const [index, target] of VARIANT_EDGES.entries()) {
    const edge = Math.min(longEdge, target)
    const input = sharp(master.data, { raw: { width, height, channels } })
      .resize(edge, edge, { fit: 'inside', withoutEnlargement: true })
    const data = await encodePreview(input, byteBudgets[index])
    variants.push({ name: edge + '.webp', type: 'image/webp', data })
    if (edge === longEdge) break
  }
  return {
    // Dimensions describe the largest display copy used to build a truthful responsive srcset.
    original: { name: 'original-' + width + 'x' + height + '.' + format.ext, type: format.type, data: buffer },
    variants
  }
}

export async function storeImage(bucket, folder, { original, variants }) {
  const files = [...variants, original]
  const stored = await Promise.allSettled(files.map(async file => {
    const path = folder + '/' + file.name
    const { error } = await bucket.upload(path, file.data, {
      contentType: file.type, cacheControl: '31536000', upsert: false
    })
    if (error) throw error
    return path
  }))
  if (stored.some(result => result.status === 'rejected')) {
    // Paths are unique to this attempt. Include ambiguous network failures in cleanup.
    await bucket.remove(files.map(file => folder + '/' + file.name))
    throw new MediaError('The upload could not be saved. Please try again.', 502)
  }
  return bucket.getPublicUrl(folder + '/' + original.name).data.publicUrl
}
