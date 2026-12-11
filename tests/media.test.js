import sharp from 'sharp'
import { describe, expect, it, vi } from 'vitest'
import { getImageProps } from '../lib/media/images'
import { safeImageSource } from '../lib/media/sources.mjs'
import { MAX_UPLOAD_BYTES } from '../lib/media/limits.mjs'
import { prepareImage, readUploadForm, storeImage } from '../lib/media/upload'

describe('responsive artwork', () => {
  it('gives each card and thumbnail bounded candidates, including older catalogue images', () => {
    const source = 'https://dominikmerschgallery.com/wp-content/uploads/cover.jpg'
    const thumb = getImageProps(source, 'thumb')
    expect(thumb.src).toContain('/_next/image?')
    expect(thumb.srcSet).toContain('&w=128&q=75 128w')
    expect(thumb.srcSet).not.toContain('256w')
    const card = getImageProps('/images/exhibitions/local.jpg')
    expect(card.srcSet).toContain('960w')
    expect(card.srcSet).not.toContain('1600w')
    expect(card.sizes).toContain('50vw')
  })

  it('only accepts catalogue asset paths and unwraps known legacy resizers', () => {
    const source = 'https://cdn.sanity.io/images/test/cover.jpg'
    expect(safeImageSource('https://wsrv.nl/?url=' + encodeURIComponent(source))).toBe(source)
    for (const url of ['https://unknown.example/cover.jpg', 'data:image/png;base64,abc',
      'https://wsrv.nl/?url=http://localhost', 'https://saintcloche.com/private',
      '//my-site.example/img.jpg', '/images/../api/private', '/images/\\other.example/img']) {
      expect(getImageProps(url)).toEqual({})
    }
  })

  it('serves prepared posters directly and never upscales tiny files or downloads a new original', async () => {
    vi.stubEnv('NEXT_PUBLIC_SUPABASE_URL', 'https://gallery-test.supabase.co')
    vi.resetModules()
    try {
      const { getImageProps: props } = await import('../lib/media/images')
      const folder = 'https://gallery-test.supabase.co/storage/v1/object/public/exhibition-images/gallery/g/media/abc/'
      const thumb = props(folder + 'original-800x1600.gif', 'thumb')
      expect(thumb.srcSet).toBe(folder + '128.webp 64w')
      expect(props(folder + 'original-48x36.jpg', 'card').srcSet).toBe(folder + '48.webp 48w')
      expect(props(folder + 'original-1600x800.jpg', 'card').srcSet).not.toContain('1600.webp')
    } finally {
      vi.unstubAllEnvs()
      vi.resetModules()
    }
  })
})

describe('gallery image uploads', () => {
  it('keeps originals and creates correctly oriented, capped WebP display files', async () => {
    const input = await sharp({ create: { width: 1800, height: 1000, channels: 3, background: '#123456' } })
      .withMetadata({ orientation: 6 }).jpeg().toBuffer()
    const image = await prepareImage(input)
    expect(image.original.name).toBe('original-889x1600.jpg')
    expect(image.original.data).toEqual(input)
    expect(image.variants.map(v => v.name)).toEqual(['128.webp', '480.webp', '960.webp', '1600.webp'])
    const small = await sharp(image.variants[0].data).metadata()
    expect(small).toMatchObject({ format: 'webp', width: 71, height: 128 })
    expect(image.variants.every((v, i) => v.data.length <= [16, 120, 380, 800][i] * 1024)).toBe(true)
  })

  it('rejects unsupported, oversized and corrupt uploads', async () => {
    const oversized = await sharp({ create: { width: 16500, height: 2, channels: 3, background: '#fff' } }).png().toBuffer()
    await expect(prepareImage(oversized)).rejects.toThrow('16,385')
    await expect(prepareImage(Buffer.alloc(MAX_UPLOAD_BYTES + 1))).rejects.toMatchObject({ status: 413 })
    await expect(prepareImage(Buffer.from('<svg width="10" height="10"></svg>'))).rejects.toThrow('JPEG')
    await expect(prepareImage(Buffer.from('invalid'))).rejects.toThrow('Choose a valid')
    const highPixels = await sharp({ create: { width: 6000, height: 5400, channels: 3, background: '#fff' } }).png().toBuffer()
    await expect(prepareImage(highPixels)).rejects.toThrow('32 megapixels')
  })

  it('bounds an incoming body without a Content-Length header', async () => {
    const request = new Request('https://saf.example/api/uploads', {
      method: 'POST', headers: { 'content-type': 'multipart/form-data; boundary=test' },
      body: Buffer.alloc(MAX_UPLOAD_BYTES + 17 * 1024)
    })
    await expect(readUploadForm(request)).rejects.toMatchObject({ status: 413 })
    const form = new FormData()
    form.append('galleryId', 'abc')
    form.append('file', new Blob(['hey'], { type: 'image/jpeg' }), 'test.jpg')
    const valid = await readUploadForm(new Request(request.url, { method: 'POST', body: form }))
    expect(valid.get('file').size).toBe(3)
    expect(valid.get('galleryId')).toBe('abc')
  })

  it('cleans up a partial upload before returning an error', async () => {
    const bucket = { upload: vi.fn(async path => ({ error: path.endsWith('.webp') ? new Error() : null })),
      remove: vi.fn(async () => ({})), getPublicUrl: vi.fn() }
    await expect(storeImage(bucket, 'folder', { original: { name: 'original.jpg' }, variants: [{ name: '128.webp' }] }))
      .rejects.toMatchObject({ status: 502 })
    expect(bucket.remove).toHaveBeenCalledWith(['folder/128.webp', 'folder/original.jpg'])
    expect(bucket.getPublicUrl).not.toHaveBeenCalled()
  })
})
