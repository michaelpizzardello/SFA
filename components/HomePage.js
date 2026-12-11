import Link from 'next/link'
import { compareISO, formatDate, formatDateRange, todayISOInSydney } from '../lib/utils/date'
import { getExhibitionSlug, getExhibitionStatus } from '../lib/utils/exhibitions'
import { DEFAULT_WINDOW, TIME_WINDOWS, countTimeWindows, windowPredicate } from '../lib/utils/windows'
import ExhibitionCard from './ExhibitionCard'
import GalleryCard from './GalleryCard'
import HeroBanner from './HeroBanner'
import { safeImageSource } from '../lib/media/sources.mjs'
import { splitTitle } from '../lib/utils/splitTitle'
import { getHomeHeroRows } from '../lib/utils/homeFeatures'

const imageFirst = (a, b) => Number(Boolean(b.exhibition.imageUrl)) - Number(Boolean(a.exhibition.imageUrl))

function windowHref(slug) {
  return slug === DEFAULT_WINDOW ? '/whats-on' : `/whats-on?when=${slug}`
}

export default function HomePage({ galleries, exhibitions }) {
  const today = todayISOInSydney()

  const galleryBySlug = new Map(galleries.map((gallery) => [gallery.slug, gallery]))
  const withMeta = exhibitions.map((exhibition) => ({
    exhibition,
    gallery: galleryBySlug.get(exhibition.gallerySlug),
    status: getExhibitionStatus(exhibition, today)
  }))

  const current = withMeta
    .filter((r) => r.status === 'current')
    .sort((a, b) => imageFirst(a, b) || compareISO(b.exhibition.startDate, a.exhibition.startDate))
  const upcoming = withMeta
    .filter((r) => r.status === 'upcoming')
    .sort((a, b) => compareISO(a.exhibition.startDate, b.exhibition.startDate))

  const eligibleHeroRows = withMeta.filter(({ exhibition }) => safeImageSource(exhibition.imageUrl))
  const featured = getHomeHeroRows(eligibleHeroRows, today).map(({ exhibition, gallery, status }) => ({
    id: exhibition.id,
    href: `/exhibition/${encodeURIComponent(getExhibitionSlug(exhibition))}`,
    imageUrl: exhibition.imageUrl,
    ...splitTitle(exhibition.artist, exhibition.title),
    gallery: gallery?.name || exhibition.galleryName,
    dates: formatDateRange(exhibition.startDate, exhibition.endDate),
    statusLabel: status === 'upcoming' ? 'Opening this week' : 'On now'
  }))

  // Live count per window — turns the quick-nav into a digest of the city, and teaches the IA.
  const windowCounts = countTimeWindows(exhibitions, today)
  const closesSoon = windowPredicate('closing-soon', today)
  const opensThisWeek = windowPredicate('opening-this-week', today)

  const closingSoon = current
    .filter((r) => closesSoon(r.exhibition))
    .sort((a, b) => compareISO(a.exhibition.endDate, b.exhibition.endDate))
    .slice(0, 8)

  const openingThisWeek = upcoming.filter((r) => opensThisWeek(r.exhibition))
  const openingRows = (openingThisWeek.length ? openingThisWeek : upcoming).slice(0, 8)
  const openingTitle = openingThisWeek.length ? 'Opening this week' : 'Opening soon'
  // Fallback rows are generic upcoming shows, so the fallback link goes to the full listing —
  // never the (empty) opening-this-week window (DESIGN_SPEC §5.1.5).
  const openingHref = openingThisWeek.length ? windowHref('opening-this-week') : '/whats-on'

  const currentBySlug = new Set(current.map((r) => r.exhibition.gallerySlug))
  const galleryCards = [...galleries]
    .sort((a, b) => Number(currentBySlug.has(b.slug)) - Number(currentBySlug.has(a.slug)))
    .slice(0, 8)

  return (
    <>
      <div className="container">
        {featured.length ? (
          <>
            <h1 className="visually-hidden">Exhibitions in Sydney</h1>
            <HeroBanner slides={featured} />
          </>
        ) : null}
        {!featured.length ? (
          <section className="home-fallback">
            <p className="u-eyebrow">On in Sydney</p>
            <h1 className="home-fallback__statement">Every exhibition on in Sydney.</h1>
          </section>
        ) : null}

        {/* TIME SPINE — the structural hinge: four named windows, each a live count of the city */}
        <nav className="home-windows" aria-label="Browse by when">
          {TIME_WINDOWS.map((w) => (
            <Link key={w.slug} className="home-windows__link" href={windowHref(w.slug)}>
              <span>{w.short}</span>
              <span className="home-windows__count">{windowCounts[w.slug]}</span>
            </Link>
          ))}
        </nav>

        {current.length ? (
          <section className="section home-section">
            <header className="section-head">
              <h2>On now</h2>
              <Link className="link-arrow" href={windowHref('on-now')}>
                See all on now →
              </Link>
            </header>
            <div className="card-grid">
              {current.slice(0, 8).map(({ exhibition, gallery, status }) => (
                <ExhibitionCard key={exhibition.id} exhibition={exhibition} gallery={gallery} status={status} />
              ))}
            </div>
          </section>
        ) : null}
      </div>

      {closingSoon.length ? (
        <div className="band home-alt">
          <div className="container">
            <section className="section home-section">
              <header className="section-head">
                <h2>Closing soon</h2>
                <Link className="link-arrow" href={windowHref('closing-soon')}>
                  See all closing soon →
                </Link>
              </header>
              <div className="card-grid">
                {closingSoon.map(({ exhibition, gallery, status }) => (
                  <ExhibitionCard key={exhibition.id} exhibition={exhibition} gallery={gallery} status={status} />
                ))}
              </div>
            </section>
          </div>
        </div>
      ) : null}

      {openingRows.length ? (
        <div className="container">
          <section className="section home-section">
            <header className="section-head">
              <h2>{openingTitle}</h2>
              <Link className="link-arrow" href={openingHref}>
                All →
              </Link>
            </header>
            <ul className="home-opening">
              {openingRows.map(({ exhibition, gallery }) => (
                <li key={exhibition.id}>
                  <Link className="home-opening__row" href={`/exhibition/${encodeURIComponent(getExhibitionSlug(exhibition))}`}>
                    <span className="home-opening__date">{formatDate(exhibition.startDate)}</span>
                    <span>
                      <span className="home-opening__title">{exhibition.title}</span>
                      <br />
                      <span className="home-opening__gallery">{gallery?.name || exhibition.galleryName}</span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        </div>
      ) : null}

      {galleryCards.length ? (
        <div className="band home-alt">
          <div className="container">
            <section className="section home-section">
              <header className="section-head">
                <h2>Galleries</h2>
                <Link className="link-arrow" href="/galleries">
                  All galleries →
                </Link>
              </header>
              <div className="card-grid">
                {galleryCards.map((gallery) => (
                  <GalleryCard key={gallery.id} gallery={gallery} />
                ))}
              </div>
            </section>
          </div>
        </div>
      ) : null}
    </>
  )
}
