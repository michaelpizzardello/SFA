import { createServerSupabase } from '@/lib/supabase/server'
import { getSessionUser } from '@/lib/auth/roles'

const GALLERY_FIELDS = {
  identity: 'id,slug,name',
  overview: 'id,slug,name,precinct,latitude,longitude,about,logo_url,cover_url',
  profile: 'id,slug,name,precinct,suburb,postcode,address,website,instagram,phone,email,about,logo_url,cover_url,latitude,longitude,opening_hours'
}
const LIST_FIELDS = 'id,exhibition_name,artist,start_date,end_date,image_url,published'
export const EXHIBITIONS_PER_PAGE = 24

export async function getOwnedGalleries(view = 'identity') {
  const user = await getSessionUser()
  if (!user) return { user: null, galleries: [] }

  const supabase = await createServerSupabase()
  // Filter by membership even for admins whose RLS can see every gallery.
  const { data, error } = await supabase.from('galleries')
    .select(`${GALLERY_FIELDS[view]},gallery_members!inner()`)
    .eq('gallery_members.user_id', user.id)
    .order('name', { ascending: true })
  if (error) throw new Error('Your galleries could not be loaded.')
  return { user, galleries: data }
}

export async function getOwnedGalleryById(galleryId) {
  const { user, galleries } = await getOwnedGalleries('profile')
  const gallery = galleries.find((g) => g.id === galleryId) || null
  return { user, gallery }
}

export async function getGalleryExhibitions(galleryId, { page = 1, limit = EXHIBITIONS_PER_PAGE } = {}) {
  const supabase = await createServerSupabase()
  const start = (page - 1) * limit
  const listQuery = supabase.from('admin_exhibitions')
    .select(LIST_FIELDS, { count: 'exact' })
    .eq('gallery_id', galleryId)
    .order('start_date', { ascending: false, nullsFirst: false })
    .order('id')
    .range(start, start + limit - 1)
  const publishedQuery = supabase.from('admin_exhibitions')
    .select('id', { count: 'exact', head: true })
    .eq('gallery_id', galleryId).eq('published', true)

  const [list, published] = await Promise.all([listQuery, publishedQuery])
  // PostgREST uses 416 when the requested page disappears after a deletion.
  if (page > 1 && list.status === 416) return { outOfRange: true }
  if (list.error || published.error) throw new Error('Your exhibitions could not be loaded.')
  return { exhibitions: list.data, total: list.count, published: published.count }
}

export async function getExhibitionForOwner(id) {
  const supabase = await createServerSupabase()
  const { data, error } = await supabase.from('admin_exhibitions')
    .select(`${LIST_FIELDS},gallery_id,opening_information,location,summary,cost`)
    .eq('id', id).maybeSingle()
  if (error?.code === '22P02') return null
  if (error) throw new Error('This exhibition could not be loaded.')
  return data
}
