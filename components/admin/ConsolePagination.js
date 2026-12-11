import Link from 'next/link'
import { CONSOLE_PAGE_SIZE } from '@/lib/data/adminConsole'

export default function ConsolePagination({ count, filters, path }) {
  if (count <= CONSOLE_PAGE_SIZE) return null
  const pageCount = Math.ceil(count / CONSOLE_PAGE_SIZE)
  function pageHref(page) {
    const params = new URLSearchParams()
    for (const key of ['q', 'status', 'gallery']) {
      if (filters[key]) params.set(key, filters[key])
    }
    if (page > 1) params.set('page', String(page))
    return params.size ? path + '?' + params : path
  }
  return (
    <nav className="con-pagination" aria-label="Results pages">
      {filters.page > 1 ? <Link className="btn btn--outline" href={pageHref(filters.page - 1)}>Previous</Link> : <span />}
      <span aria-current="page">Page {filters.page} of {pageCount}</span>
      {filters.page < pageCount ? <Link className="btn btn--outline" href={pageHref(filters.page + 1)}>Next</Link> : <span />}
    </nav>
  )
}
