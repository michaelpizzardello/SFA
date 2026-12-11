import WorkspaceNav from './WorkspaceNav'

const LINKS = [
  ['/dashboard', 'Overview'],
  ['/dashboard/exhibitions', 'Exhibitions'],
  ['/dashboard/profile', 'Profile']
]

export default function DashboardNav({ isSuperAdmin = false }) {
  const utilities = isSuperAdmin ? [['/console', 'Console'], ['/', 'View site']] : [['/', 'View site']]
  return (
    <WorkspaceNav home="/dashboard" brand="Sydney Art Finder" label="Gallery dashboard"
      subtitle="Gallery dashboard" links={LINKS} utilityLinks={utilities} />
  )
}
