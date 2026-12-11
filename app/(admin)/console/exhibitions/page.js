import ConsoleDirectory from '@/components/admin/ConsoleDirectory'
import { getConsoleExhibitions, getGalleryChoices } from '@/lib/data/adminConsole'

export default async function ConsoleExhibitionsPage({ searchParams }) {
  const params = await searchParams
  const [result, galleries] = await Promise.all([getConsoleExhibitions(params), getGalleryChoices()])
  return <ConsoleDirectory result={result} galleries={galleries} />
}
