import Link from 'next/link'
import CardImage from '@/components/CardImage'
import { formatDate } from '@/lib/utils/date'
import PublishExhibitionButton from './PublishExhibitionButton'

export default function ExhibitionList({ exhibitions, allowPublishing = false }) {
  return (
    <ul className="dash-extable">
      {exhibitions.map((exhibition) => (
        <li className="dash-extable__row" key={exhibition.id}>
          <Link className="dash-extable__edit" prefetch={false}
            href={`/dashboard/exhibitions/${exhibition.id}`}
            aria-label={`Edit ${exhibition.exhibition_name}`}>
            {exhibition.image_url ? (
              <CardImage variant="thumb" className="table__thumb" src={exhibition.image_url} alt="" />
            ) : <span className="table__thumb" aria-hidden="true" />}
            <span className="dash-extable__main">
              <span className="table__primary table__primary--work">{exhibition.exhibition_name}</span>
              <span className="table__fact">
                {exhibition.artist && <>{exhibition.artist} · </>}
                {formatDate(exhibition.start_date)}
                {exhibition.end_date && <> – {formatDate(exhibition.end_date)}</>}
              </span>
            </span>
            <span className={`table__status${exhibition.published ? '' : ' table__status--muted'}`}>
              {exhibition.published ? 'Published' : 'Draft'}
            </span>
          </Link>
          {allowPublishing && <PublishExhibitionButton id={exhibition.id} published={exhibition.published} title={exhibition.exhibition_name} />}
        </li>
      ))}
    </ul>
  )
}
