import Link from 'next/link'
import { getExhibitionSlug } from '../lib/utils/exhibitions'
import { splitTitle } from '../lib/utils/splitTitle'
import { formatDate } from '../lib/utils/date'

function OpeningRows({ rows, previousDate }) {
  return (
    <ul className="edition-programme__list">
      {rows.map(({ exhibition, gallery }, index) => {
        const { title, artist } = splitTitle(exhibition.artist, exhibition.title)
        const lastDate = index ? rows[index - 1].exhibition.startDate : previousDate
        return (
          <li key={exhibition.id}>
            {exhibition.startDate !== lastDate && (
              <time className="edition-programme__day" dateTime={exhibition.startDate}>{formatDate(exhibition.startDate)}</time>
            )}
            <Link href={`/exhibition/${encodeURIComponent(getExhibitionSlug(exhibition))}`}>
              <span className="edition-programme__title">{title || artist}</span>
              {artist && title && artist !== 'Group Exhibition' ? <span className="edition-programme__artist">{artist}</span> : null}
              <span className="edition-programme__gallery">{gallery?.name || exhibition.galleryName}</span>
            </Link>
          </li>
        )
      })}
    </ul>
  )
}

export default function OpeningProgramme({ rows, heading, href }) {
  const rest = rows.slice(3)
  return (
    <section className="edition-programme" aria-labelledby="opening-programme">
      <header className="edition-programme__head">
        <h2 id="opening-programme">{heading}</h2>
        <Link href={href} aria-label={`Browse exhibitions ${heading.toLowerCase()}`}>View all <span aria-hidden="true">↗</span></Link>
      </header>
      <OpeningRows rows={rows.slice(0, 3)} />
      {rest.length > 0 && (
        <details className="edition-programme__more">
          <summary>{rest.length} more {rest.length === 1 ? 'exhibition' : 'exhibitions'}</summary>
          <OpeningRows rows={rest} previousDate={rows[2].exhibition.startDate} />
        </details>
      )}
    </section>
  )
}
