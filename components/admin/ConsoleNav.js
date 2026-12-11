import WorkspaceNav from '@/components/dashboard/WorkspaceNav'

const LINKS = [
  ['/console', 'Overview'],
  ['/console/galleries', 'Galleries'],
  ['/console/exhibitions', 'Exhibitions']
]

const UTILITIES = [
  ['/dashboard', 'My gallery'],
  ['/', 'View site']
]

export default function ConsoleNav() {
  return (
    <WorkspaceNav home="/console" brand="SAF Console" label="Console" links={LINKS} utilityLinks={UTILITIES} />
  )
}
