import { loadSiteData } from '../../../lib/data/loadData'
import { selectSavedCards } from '../../../lib/data/savedCards'
import { validSavedBatch } from '../../../lib/utils/savedLookup'

export async function POST(request) {
  const items = await request.json().catch(() => null)
  if (!validSavedBatch(items)) return Response.json({ error: 'Invalid saved items.' }, { status: 400 })
  const catalogue = await loadSiteData()
  return Response.json(selectSavedCards(catalogue, items), { headers: { 'Cache-Control': 'private, no-store' } })
}
