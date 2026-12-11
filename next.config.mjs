import { remotePatterns } from './lib/media/sources.mjs'

export default {
  images: {
    localPatterns: [{ pathname: '/images/**', search: '' }],
    remotePatterns,
    deviceSizes: [384, 480, 640, 960, 1280, 1600],
    imageSizes: [64, 128, 256],
    qualities: [75],
    maximumRedirects: 0,
    maximumResponseBody: 8 * 1024 * 1024
  }
}
