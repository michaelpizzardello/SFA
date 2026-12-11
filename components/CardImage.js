import { getImageProps } from '../lib/media/images'

export default function CardImage({ src, className = '', alt = '', variant = 'card' }) {
  const image = getImageProps(src, variant)
  if (!image.src) return null
  return <img {...image} className={className + ' loaded'} alt={alt} loading="lazy" decoding="async" />
}
