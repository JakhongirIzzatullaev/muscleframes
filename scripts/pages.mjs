// Addresses, head tags and structured data of the viewer pages. The build and the browser both use them.

export const SITE_URL = 'https://jakhongirizzatullaev.github.io/muscleframes/'

/** The day the first 40 clips went online. A clip added later needs its own date here. */
const UPLOAD_DATE = '2026-12-30T00:00:00+05:00'
const CC_BY = 'https://creativecommons.org/licenses/by/4.0/'
const SITE_NAME = 'MuscleFrames'

/** @param {string} id */
export const exercisePath = (id) => `/exercises/${id}/`

/** @param {string} path Path inside the site, starting with a slash. */
const absolute = (path) => SITE_URL + path.replace(/^\//, '')

/**
 * New path for an address from the time of hash links, such as "#/exercise/push-up".
 * @param {string} hash
 * @returns {string | undefined}
 */
export function pathFromHash(hash) {
  const id = /^#\/exercise\/([a-z0-9-]+)\/?$/.exec(hash)?.[1]
  if (id) return exercisePath(id)
  return hash.startsWith('#/') ? '/' : undefined
}

/**
 * @typedef {{ mp4: string, webp: string, poster: string }} Media
 * @typedef {{ id: string, name: string, primary: readonly string[], media?: Readonly<Media> }} PageExercise
 * @typedef {{ title: string, description: string, url: string, type: string, image: { url: string, type: string, width: number, height: number, alt: string }, card: string, video?: string }} Page
 */

/** @returns {Page} */
export function homePage() {
  return {
    title: `Free Exercise Animations with Highlighted Muscles | ${SITE_NAME}`,
    description: 'Free looping exercise animations with highlighted muscles. MP4, animated WebP and JSON data for fitness apps, including commercial ones, with attribution.',
    url: SITE_URL,
    type: 'website',
    image: { url: absolute('social-preview.png'), type: 'image/png', width: 1280, height: 640, alt: 'MuscleFrames: exercise animations with highlighted muscles' },
    card: 'summary_large_image',
  }
}

/**
 * @param {PageExercise} exercise
 * @param {(id: string) => string} muscleLabel
 * @returns {Page}
 */
export function exercisePage({ id, name, primary, media }, muscleLabel) {
  const muscles = primary.map(muscleLabel).join(', ')
  const page = {
    title: `${name}: Animation and Muscles Worked | ${SITE_NAME}`,
    url: absolute(exercisePath(id)),
  }
  if (!media) {
    return { ...homePage(), ...page, description: `${name}: muscles worked (${muscles}), equipment and step-by-step instructions. The animation is coming soon.` }
  }
  return {
    ...page,
    description: `Looping ${name} animation with highlighted muscles: ${muscles}. Step-by-step instructions, MP4 and WebP files, free for commercial apps with attribution.`,
    type: 'video.other',
    image: { url: absolute(media.poster), type: 'image/webp', width: 720, height: 720, alt: `${name} with the working muscles highlighted` },
    card: 'summary',
    video: absolute(media.mp4),
  }
}

/** @param {string} text */
const escapeHtml = (text) => text.replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`)

/**
 * Head tags of a page. The attribute data-page lets the browser replace them when the visitor moves on.
 * @param {Page} page
 */
export function headTags({ title, description, url, type, image, card, video }) {
  const og = [
    ['og:site_name', SITE_NAME], ['og:type', type], ['og:title', title], ['og:description', description], ['og:url', url],
    ['og:image', image.url], ['og:image:type', image.type], ['og:image:width', `${image.width}`], ['og:image:height', `${image.height}`], ['og:image:alt', image.alt],
    ...(video ? [['og:video', video], ['og:video:type', 'video/mp4'], ['og:video:width', '720'], ['og:video:height', '720']] : []),
  ]
  return [
    `<title data-page>${escapeHtml(title)}</title>`,
    `<meta data-page name="description" content="${escapeHtml(description)}" />`,
    `<link data-page rel="canonical" href="${url}" />`,
    ...og.map(([property, content]) => `<meta data-page property="${property}" content="${escapeHtml(content)}" />`),
    `<meta data-page name="twitter:card" content="${card}" />`,
  ].join('\n    ')
}

/**
 * VideoObject for search engines, or an empty string while the animation is planned.
 * @param {PageExercise} exercise
 * @param {Page} page
 * @param {number} seconds
 */
export function videoData({ name, media }, page, seconds) {
  if (!media) return ''
  const data = {
    '@context': 'https://schema.org',
    '@type': 'VideoObject',
    name: `${name} animation`,
    description: page.description,
    thumbnailUrl: [page.image.url],
    uploadDate: UPLOAD_DATE,
    duration: `PT${Math.max(1, Math.round(seconds))}S`,
    contentUrl: page.video,
    url: page.url,
    width: 720,
    height: 720,
    license: CC_BY,
    creator: { '@type': 'Person', name: 'Jakhongir Izzatullaev' },
  }
  return `<script data-page type="application/ld+json">${JSON.stringify(data).replaceAll('<', '\\u003c')}</script>`
}

/** @param {readonly { id: string }[]} exercises */
export function sitemap(exercises) {
  const urls = ['/', ...exercises.map((e) => exercisePath(e.id))]
  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...urls.map((path) => `  <url><loc>${absolute(path)}</loc></url>`),
    '</urlset>',
    '',
  ].join('\n')
}
