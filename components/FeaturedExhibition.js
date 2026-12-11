import Link from 'next/link'
import { getImageProps } from '../lib/media/images'

// Render each feature as an ordinary link so the edition is readable before hydration.
export default function FeaturedExhibition({ show, lead = false, compact = false }) {
  const image = getImageProps(show.imageUrl, compact ? 'thumb' : lead ? 'feature' : 'companion')
  return (
    <article className={`edition-story${lead ? ' edition-story--lead' : ''}${compact ? ' edition-story--compact' : ''}`}>
      <Link className="edition-story__link" href={show.href}>
        <div className="edition-story__plate">
          <img {...image} alt="" decoding="async" loading={compact ? 'lazy' : 'eager'} fetchPriority={lead ? 'high' : 'auto'} />
        </div>
        <div className="edition-story__caption">
          {show.artist && show.title ? <p className="edition-story__artist">{show.artist}</p> : null}
          <h3 className="edition-story__title">{show.title || show.artist}</h3>
          <p className="edition-story__gallery">{show.gallery}</p>
          <p className="edition-story__dates">{show.dates}</p>
        </div>
      </Link>
    </article>
  )
}
