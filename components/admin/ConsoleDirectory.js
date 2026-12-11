import ConsoleFilters from './ConsoleFilters'
import ConsolePagination from './ConsolePagination'
import ConsoleRecords from './ConsoleRecords'

export default function ConsoleDirectory({ result: { rows, filters, count }, galleries }) {
  const exhibition = Boolean(galleries)
  const title = exhibition ? 'Exhibitions' : 'Galleries'
  const path = '/console/' + title.toLowerCase()
  return (
    <section className="con-panel">
      <h1 className="page-head__title">{title}</h1>
      <div className="con-directory">
        <ConsoleFilters filters={filters} galleries={galleries}
          statuses={exhibition ? ['Published', 'Draft', 'Hidden'] : ['Visible', 'Hidden']}
          searchLabel={exhibition ? 'Search title or gallery' : 'Search gallery or precinct'} />
        <p className="con-results-meta" role="status">{count} {count === 1 ? 'result' : 'results'}</p>
        {rows.length ? <ConsoleRecords rows={rows} exhibition={exhibition} /> : (
          <div className="con-empty">
            <h2>No {title.toLowerCase()} found</h2>
            {filters.q || filters.status || filters.gallery ? <p>Try another search or reset the filters.</p> : null}
          </div>
        )}
        <ConsolePagination path={path} count={count} filters={filters} />
      </div>
    </section>
  )
}
