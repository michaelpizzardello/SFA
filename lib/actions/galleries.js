'use server'

import { revalidatePath, updateTag } from 'next/cache'
import { PUBLIC_SITE_DATA_CACHE_TAG } from '@/lib/data/cache'
import { createServerSupabase } from '@/lib/supabase/server'
import { buildGalleryProfilePatch } from '@/lib/utils/galleryProfilePatch'

export async function updateGalleryAction(prevState, formData) {
  const supabase = await createServerSupabase()
  const {
    data: { user }
  } = await supabase.auth.getUser()
  if (!user) return { error: 'You are not signed in.' }

  const galleryId = String(formData.get('galleryId') || '')
  if (!galleryId) return { error: 'Missing gallery.' }
  const { changes, error: validationError } = buildGalleryProfilePatch(formData)
  if (validationError) return { error: validationError }

  // RLS (member_update) + guard_gallery ensure this only ever touches the user's own gallery
  // and never the protected columns.
  const { data, error } = await supabase.from('galleries')
    .update(changes).eq('id', galleryId).select('id').maybeSingle()
  if (error || !data) return { error: error?.message || 'Your profile could not be saved.' }

  updateTag(PUBLIC_SITE_DATA_CACHE_TAG)
  revalidatePath('/dashboard')
  revalidatePath('/dashboard/profile')
  return { ok: true, changes, message: 'Profile saved.' }
}
