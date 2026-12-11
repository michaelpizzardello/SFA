import Link from 'next/link'
import { compareISO, formatDateRange, todayISOInSydney } from '../lib/utils/date'
import { getExhibitionSlug, getExhibitionStatus } from '../lib/utils/exhibitions'
import { DEFAULT_WINDOW, TIME_WINDOWS, countTimeWindows, windowPredicate } from '../lib/utils/windows'
import ExhibitionCard from './ExhibitionCard'
import GalleryCard from './GalleryCard'
import FeaturedExhibition from './FeaturedExhibition'
import OpeningProgramme from './OpeningProgramme'
import { safeImageSource } from '../lib/media/sources.mjs'
import { splitTitle } from '../lib/utils/splitTitle'
import { getHomeHeroRows } from '../lib/utils/homeFeatures'

const imageFirst = (a, b) => Number(Boolean(b.exhibition.imageUrl)) - Number(Boolean(a.exhibition.imageUrl))

function windowHref(slug) {
  return slug === DEFAULT_WINDOW ? '/whats-on' : `/whats-on?when=${slug}`
}

export default function HomePage({ galleries, exhibitions }) {
  const today = todayISOInSydney()
  const editionDate = new Intl.DateTimeFormat('en-AU', {
    weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC'
  }).format(new Date(today + 'T12:00:00Z'))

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
  const featured = getHomeHeroRows(eligibleHeroRows, today).map(({ exhibition, gallery }) => ({
    id: exhibition.id,
    href: `/exhibition/${encodeURIComponent(getExhibitionSlug(exhibition))}`,
    imageUrl: exhibition.imageUrl,
    ...splitTitle(exhibition.artist, exhibition.title),
    gallery: gallery?.name || exhibition.galleryName,
    dates: formatDateRange(exhibition.startDate, exhibition.endDate)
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
        <header className="edition-masthead">
          <h1>Sydney Art Finder</h1>
          <time dateTime={today}>{editionDate}</time>
        </header>
        {featured.length || openingRows.length ? (
          <div className={`edition-front${featured.length && openingRows.length ? '' : ' edition-front--single'}`}>
            {featured.length > 0 && (
              <section className="edition-features" aria-labelledby="edition-features">
                <h2 className="edition-section-title" id="edition-features">Featured exhibitions</h2>
                <div className="edition-pair">
                  {featured.slice(0, 2).map((show, index) => (
                    <FeaturedExhibition key={show.id} show={show} lead={index === 0} />
                  ))}
                </div>
              </section>
            )}
            {openingRows.length > 0 && (
              <OpeningProgramme rows={openingRows} heading={openingTitle} href={openingHref} />
            )}
          </div>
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

        {featured.length > 2 && (
          <section className="edition-more" aria-labelledby="more-features">
            <h2 className="edition-section-title" id="more-features">More featured exhibitions</h2>
            <div className="edition-more__grid">
              {featured.slice(2).map(show => <FeaturedExhibition key={show.id} show={show} compact />)}
            </div>
          </section>
        )}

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
