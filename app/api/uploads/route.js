import { NextResponse } from 'next/server'
import { randomUUID } from 'node:crypto'
import { createServerSupabase } from '@/lib/supabase/server'
import { MAX_UPLOAD_BYTES } from '@/lib/media/limits.mjs'
import { MediaError, prepareImage, readUploadForm, storeImage } from '@/lib/media/upload'

export async function POST(request) {
  const supabase = await createServerSupabase()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  try {
    const form = await readUploadForm(request)
    const file = form.get('file')
    const galleryId = String(form.get('galleryId') || '')
    if (!(file instanceof File)) throw new MediaError('Choose an image to upload.')
    if (!galleryId) throw new MediaError('Missing gallery.')
    if (file.size > MAX_UPLOAD_BYTES) throw new MediaError('Choose an image of 4 MB or less.', 413)

    const { data: membership } = await supabase.from('gallery_members').select('gallery_id')
      .eq('gallery_id', galleryId).eq('user_id', user.id).maybeSingle()
    if (!membership) return NextResponse.json({ error: 'Forbidden.' }, { status: 403 })

    const image = await prepareImage(Buffer.from(await file.arrayBuffer()))
    const url = await storeImage(supabase.storage.from('exhibition-images'), 'gallery/' + galleryId + '/media/' + randomUUID(), image)
    return NextResponse.json({ url })
  } catch (error) {
    if (error instanceof MediaError) return NextResponse.json({ error: error.message }, { status: error.status })
    return NextResponse.json({ error: 'The image could not be saved. Please try again.' }, { status: 500 })
  }
}
