import 'server-only'
import { cache } from 'react'
import { requireSuperAdmin } from '@/lib/auth/roles'
import { createAdminSupabase } from '@/lib/supabase/admin'
import { foldSearchText } from '@/lib/utils/text'

export const CONSOLE_PAGE_SIZE = 30

const getConsoleDb = cache(async () => {
  await requireSuperAdmin()
  return createAdminSupabase()
})

function checked(response) {
  if (response.error) throw new Error(response.error.message)
  return response
}

export async function getGalleryChoices() {
  const db = await getConsoleDb()
  const choices = []
  const batchSize = 500
  // Only names and identifiers are hydrated into the select. Read beyond the
  // PostgREST row cap as the directory grows, with deterministic boundaries.
  while (true) {
    const { data } = checked(await db.from('galleries')
      .select('id, name, is_claimed')
      .order('name').order('id')
      .range(choices.length, choices.length + batchSize - 1))
    choices.push(...data)
    if (data.length < batchSize) return choices
  }
}

export async function getConsoleStats() {
  const db = await getConsoleDb()
  const count = (table) => db.from(table).select('id', { count: 'exact', head: true })
  const queries = [
    count('galleries'),
    count('galleries').eq('is_claimed', true),
    count('public_exhibitions'),
    count('galleries').eq('hidden_by_admin', true)
  ]
  const counts = await Promise.all(queries)
  return counts.map((result) => checked(result).count)
}

function readParams(params, statuses) {
  const text = (key) => typeof params[key] === 'string' ? params[key].trim() : ''
  const requested = Number(text('page'))
  return {
    q: text('q').slice(0, 200),
    gallery: text('gallery'),
    status: statuses.includes(text('status')) ? text('status') : '',
    page: Number.isSafeInteger(requested) && requested > 0 && requested < 10000000 ? requested : 1
  }
}

async function loadPage(buildQuery, filters) {
  const offset = (filters.page - 1) * CONSOLE_PAGE_SIZE
  const response = await buildQuery().range(offset, offset + CONSOLE_PAGE_SIZE - 1)
  // A saved URL or moderation change can move the last matching row off this page.
  if (filters.page > 1 && (response.error?.code === 'PGRST103' || (!response.error && !response.data.length))) {
    return loadPage(buildQuery, { ...filters, page: 1 })
  }
  const { data, count } = checked(response)
  return { rows: data, count, filters }
}

export async function getConsoleExhibitions(params) {
  const db = await getConsoleDb()
  const filters = readParams(params, ['published', 'draft', 'hidden'])
  if (!/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(filters.gallery)) filters.gallery = ''
  return loadPage(() => {
    const source = filters.q
      ? db.rpc('search_console_exhibitions', { needle: foldSearchText(filters.q) }, { count: 'exact' })
      : db.from('admin_exhibitions')
    let query = source.select('id,slug,exhibition_name,gallery_name,start_date,published,hidden_by_admin,source', { count: 'exact' })
    if (filters.status) {
      query = query.eq('hidden_by_admin', filters.status === 'hidden')
      if (filters.status !== 'hidden') query = query.eq('published', filters.status === 'published')
    }
    if (filters.gallery) query = query.eq('gallery_id', filters.gallery)
    return query.order('start_date', { ascending: false }).order('id')
  }, filters)
}

export async function getConsoleGalleries(params) {
  const db = await getConsoleDb()
  const filters = readParams(params, ['visible', 'hidden'])
  return loadPage(() => {
    const source = filters.q
      ? db.rpc('search_console_galleries', { needle: foldSearchText(filters.q) }, { count: 'exact' })
      : db.from('galleries')
    let query = source.select('id,slug,name,precinct,is_claimed,hidden_by_admin', { count: 'exact' })
    if (filters.status) query = query.eq('hidden_by_admin', filters.status === 'hidden')
    return query.order('name').order('id')
  }, filters)
}
