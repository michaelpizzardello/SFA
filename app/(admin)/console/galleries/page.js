import ConsoleDirectory from '@/components/admin/ConsoleDirectory'
import { getConsoleGalleries } from '@/lib/data/adminConsole'

export default async function ConsoleGalleriesPage({ searchParams }) {
  return <ConsoleDirectory result={await getConsoleGalleries(await searchParams)} />
}
