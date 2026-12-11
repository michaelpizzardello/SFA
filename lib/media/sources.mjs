// Known asset directories from the public exhibition feed and gallery directory.
// New gallery uploads use the configured project's storage bucket automatically.
const galleryAssetPaths = [
  ['/wp-content/uploads/', [
    'amesyavuz.com', 'artsite.com.au', 'curatorialandco.com', 'dominikmerschgallery.com',
    'kingstreetgallery.com.au', 'media.mcontemp.com', 'mosmanartgallery.org.au',
    'whiterabbitcollection.org', 'www.1301sw.com', 'www.maiswright.com',
    'www.scratchartspace.com', 'www.shervingallery.com.au', 'www.tiliqua.com.au'
  ]],
  ['/cdn/shop/', ['australiangalleries.com.au', 'saintcloche.com']],
  ['/images/', ['cdn.sanity.io', 'stanleystreetgallery.com.au', 'utopiaartsydney.com.au',
    'www.annandalegalleries.com.au', 'www.roslynoxley9.com.au']],
  ['/files/', ['www.mca.com.au', 'www.woollahragallery.com.au']],
  ['/img/b/', ['blogger.googleusercontent.com']],
  ['/MZVheZnTrcJdSEpaAFKqmXxauEFXNCGM/assets/', ['cdn-ilekpme.nitrocdn.com']],
  ['/s/files/', ['cdn.shopify.com']],
  ['/w/', ['freight.cargo.site']],
  ['/media/uploads/', ['goulburnregionalartgallery.com.au']],
  ['/barometer.net.au/wp-content/', ['i0.wp.com']],
  ['/i/', ['images.humanitix.com']],
  ['/', ['images.roslynoxley9.com.au', 'static-assets.artlogic.net']],
  ['/content/v1/', ['images.squarespace-cdn.com']],
  ['/4a478f37/dms3rep/', ['lirp.cdn-website.com']],
  ['/DesktopModules/web105_gallery/', ['m2gallery.com.au']],
  ['/v/', ['scontent.cdninstagram.com']],
  ['/media/', ['static.wixstatic.com']],
  ['/content/5acdbec970e802e48704b34b/', ['images.squarespace-cdn.com']],
  ['/2015/wp-content/', ['sydneycontemporary.com.au']],
  ['/media/pages/', ['artspace.org.au']],
  ['/content/uploads/', ['www.chalkhorse.com.au']],
  ['/53320/', ['www.datocms-assets.com']],
  ['/42890/', ['www.datocms-assets.com']],
  ['/content/dam/', ['www.sydney.edu.au']],
  ['/AdaptiveImages/optimizely/', ['www.uts.edu.au']]
]

export const bucketPath = '/storage/v1/object/public/exhibition-images/'
const configuredStorage = process.env.NEXT_PUBLIC_SUPABASE_URL
export const storageOrigin = configuredStorage ? new URL(configuredStorage).origin : null
const patterns = galleryAssetPaths.flatMap(([prefix, hosts]) =>
  hosts.map((hostname) => ({ protocol: 'https', hostname, port: '', pathname: prefix + '**' }))
)
if (storageOrigin) {
  const { protocol, hostname, port } = new URL(storageOrigin)
  patterns.push({ protocol: protocol.slice(0, -1), hostname, port, pathname: bucketPath + '**' })
}
export const remotePatterns = patterns

export function safeImageSource(value) {
  if (typeof value !== 'string' || !value || value.includes('\\')) return null
  if (/^\/images\/[\w./%-]+$/i.test(value)) {
    const path = new URL(value, 'https://local.invalid').pathname
    return path.startsWith('/images/') ? path : null
  }
  try {
    let url = new URL(value)
    // Older listings store a resizer URL. Only accept the underlying approved asset.
    if (url.origin === 'https://wsrv.nl' && url.pathname === '/') {
      url = new URL(url.searchParams.get('url'))
    } else if (url.origin === 'https://stanleystreetgallery.com.au' && url.pathname === '/thumb.php') {
      url = new URL(url.searchParams.get('src'))
    }
    if (url.origin === 'https://www.artspace.org.au') url.hostname = 'artspace.org.au'
    if (url.origin === 'https://www.uts.edu.au') {
      url.pathname = url.pathname.replace(/^\/cdn-cgi\/image\/[^/]+\/AdaptiveImages\//, '/AdaptiveImages/')
    }
    if (url.origin === 'https://static1.squarespace.com' &&
      url.pathname === '/static/5acdbec970e802e48704b34b/t/6ab357cfd5e67563c3b4eb9d/1790138319343/6+Aaron-Matheson-5k-WEB-20260908-04507.jpg') {
      url = new URL('https://images.squarespace-cdn.com/content/5acdbec970e802e48704b34b/1789792597259-CQSU3A66CFLUPMPDAF96/6+Aaron-Matheson-5k-WEB-20260908-04507.jpg')
    }
    if (url.hostname === 'www.roslynoxley9.com.au') url.pathname = url.pathname.replace(/\/{2,}/g, '/')
    if (url.username || url.password || url.hash) return null
    const approved = patterns.some((p) => url.protocol === p.protocol + ':' &&
      url.hostname === p.hostname && url.port === p.port && url.pathname.startsWith(p.pathname.slice(0, -2)))
    return approved ? url.href : null
  } catch {
    return null
  }
}
