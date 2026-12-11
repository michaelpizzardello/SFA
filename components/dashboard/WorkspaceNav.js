'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useRef } from 'react'
import { signOutAction } from '@/lib/actions/auth'

export default function WorkspaceNav({ home, brand, label, subtitle, links, utilityLinks }) {
  const pathname = usePathname()
  const menuRef = useRef(null)
  const selected = links.find(([href]) => pathname === href || (href !== home && pathname.startsWith(href + '/')))

  useEffect(() => {
    const menu = menuRef.current
    menu.open = false
    function dismiss(event) {
      if (menu.open && !menu.contains(event.target)) menu.open = false
    }
    document.addEventListener('pointerdown', dismiss)
    return () => document.removeEventListener('pointerdown', dismiss)
  }, [pathname])

  function handleMenuKey(event) {
    if (event.key !== 'Escape' || !menuRef.current.open) return
    menuRef.current.open = false
    menuRef.current.querySelector('summary').focus()
  }

  const destinations = (
    <nav className="dash-nav__links" aria-label={label}>
      {links.map(([href, title]) => (
        <Link key={href} href={href} className={`dash-nav__link${href === selected?.[0] ? ' is-active' : ''}`}
          aria-current={href === selected?.[0] ? (href === pathname ? 'page' : 'location') : undefined}>
          {title}
        </Link>
      ))}
    </nav>
  )
  const utilities = (
    <div className="dash-nav__util">
      {utilityLinks.map(([href, title]) => <Link key={href} href={href} className="dash-nav__utillink">{title}</Link>)}
      <form action={signOutAction}>
        <button className="dash-nav__utillink" type="submit">Sign out</button>
      </form>
    </div>
  )

  return (
    <header className="dash-nav">
      <Link href={home} className="dash-nav__brand">
        <span className="dash-nav__wordmark">{brand}</span>
        {subtitle ? <span className="dash-nav__sub">{subtitle}</span> : null}
      </Link>
      {destinations}
      {utilities}
      <details ref={menuRef} className="dash-nav__mobile-menu" onKeyDown={handleMenuKey}>
        <summary aria-label={`${selected?.[1] || label} menu`}>
          <span>{selected?.[1] || label}</span>
          <svg aria-hidden="true" width="14" height="14" fill="none" viewBox="0 0 14 14">
            <path d="m3 5 4 4 4-4" stroke="currentColor" strokeWidth="1.5" />
          </svg>
        </summary>
        <div className="dash-nav__mobile-panel" onClick={(event) => {
          if (event.target.closest('a')) menuRef.current.open = false
        }}>
          {destinations}
          {utilities}
        </div>
      </details>
    </header>
  )
}
