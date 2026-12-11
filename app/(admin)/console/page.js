import InviteGalleryForm from '@/components/admin/InviteGalleryForm'
import { getConsoleStats, getGalleryChoices } from '@/lib/data/adminConsole'

const labels = ['Galleries', 'Claimed galleries', 'Live exhibitions', 'Hidden galleries']

export default async function ConsoleOverview() {
  const [counts, galleries] = await Promise.all([getConsoleStats(), getGalleryChoices()])
  return (
    <section className="con-panel">
      <h1 className="page-head__title">Overview</h1>
      <dl className="stat-row con-stats">
        {labels.map((label, index) => (
          <div className="stat-cell" key={label}>
            <dt className="stat-cell__label">{label}</dt>
            <dd className="stat-cell__count">{counts[index]}</dd>
          </div>
        ))}
      </dl>
      <InviteGalleryForm galleries={galleries} />
    </section>
  )
}
