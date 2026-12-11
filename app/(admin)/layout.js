import '../styles/pages/dashboard.css'
import '../styles/pages/console.css'
import ConsoleNav from '@/components/admin/ConsoleNav'

export const dynamic = 'force-dynamic'

export const metadata = {
  title: 'Console | Sydney Art Finder'
}

export default function ConsoleLayout({ children }) {
  return (
    <div className="dash-shell">
      <ConsoleNav />
      <div className="dash-main">{children}</div>
    </div>
  )
}
