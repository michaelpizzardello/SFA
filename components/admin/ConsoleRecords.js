import Link from 'next/link'
import { setExhibitionHiddenAction, setGalleryHiddenAction } from '@/lib/actions/admin'
import { formatDate } from '@/lib/utils/date'
import VisibilityButton from './VisibilityButton'

function presentation(row, exhibition) {
  if (exhibition) {
    return {
      name: row.exhibition_name,
      detail: [row.gallery_name, formatDate(row.start_date), row.source === 'manual' ? null : row.source],
      status: row.hidden_by_admin ? 'Hidden' : row.published ? 'Published' : 'Draft',
      path: '/exhibition/'
    }
  }
  return {
    name: row.name,
    detail: [row.precinct, row.is_claimed ? 'Claimed' : 'Unclaimed'],
    status: row.hidden_by_admin ? 'Hidden' : 'Visible',
    path: '/gallery/'
  }
}

export default function ConsoleRecords({ rows, exhibition = false }) {
  return (
    <table className="con-records" role="table" aria-label={exhibition ? 'Exhibition results' : 'Gallery results'}>
      <thead><tr>
        <th scope="col">{exhibition ? 'Exhibition' : 'Gallery'}</th>
        <th scope="col">{exhibition ? 'Gallery / start date' : 'Precinct / ownership'}</th>
        <th scope="col">Status</th><th scope="col">Actions</th>
      </tr></thead>
      <tbody>
        {rows.map((row) => {
          const record = presentation(row, exhibition)
          return (
            <tr key={row.id}>
              <th scope="row" className={'con-records__name' + (exhibition ? ' con-records__work' : '')}>{record.name}</th>
              <td className="con-records__fact">{record.detail.filter(Boolean).join(' · ')}</td>
              <td className="con-records__status">{record.status}</td>
              <td className="con-records__actions">
                {row.slug ? <Link prefetch={false} className="btn btn--text" href={record.path + row.slug}
                  aria-label={'View ' + record.name}>View</Link> : null}
                <form action={exhibition ? setExhibitionHiddenAction : setGalleryHiddenAction}>
                  <input type="hidden" name="id" value={row.id} />
                  <input type="hidden" name="hidden" value={String(!row.hidden_by_admin)} />
                  <VisibilityButton hidden={row.hidden_by_admin} name={record.name} />
                </form>
              </td>
            </tr>
          )
        })}
      </tbody>
    </table>
  )
}
