// Rules for published media files. Shared by validate.mjs and add-media.mjs.
import { readFileSync } from 'node:fs'
import { mp4Info, webpInfo } from './media-info.mjs'

const MB = 1024 * 1024
// Default jsDelivr limits for GitHub-hosted files.
const MAX_FILE = 20 * MB
export const MAX_TOTAL = 150 * MB
export const MIN_SECONDS = 1
export const MAX_SECONDS = 15
const MAX_DRIFT = 0.1

export const mediaFiles = (id) => [`${id}.mp4`, `${id}.webp`, `${id}-poster.webp`]

/** The media field of a ready exercise in data/exercises.json. */
export function mediaPaths(id) {
  const [mp4, webp, poster] = mediaFiles(id).map((file) => `media/${id}/${file}`)
  return { mp4, webp, poster }
}

/** Checks the three files of one exercise. pathOf maps a file name to its path. */
export function checkMedia(id, pathOf, { width, height }) {
  const errors = []
  const [mp4, webp, poster] = mediaFiles(id)
  const seconds = {}

  for (const file of [mp4, webp, poster]) {
    try {
      const buf = readFileSync(pathOf(file))
      if (buf.length > MAX_FILE) throw new Error('is larger than 20 MB')
      if (/\/Users\/|\/home\/|[A-Z]:\\Users\\/.test(buf.toString('latin1'))) {
        throw new Error('contains a path from a local computer in its metadata')
      }
      const info = file === mp4 ? mp4Info(buf) : webpInfo(buf)
      if (info.width !== width || info.height !== height) {
        throw new Error(`is ${info.width}x${info.height}, expected ${width}x${height}`)
      }
      if (file === poster) {
        if (info.animated) throw new Error('must be a still image')
        continue
      }
      if (file === webp && !info.animated) throw new Error('must be an animated WebP')
      if (info.seconds < MIN_SECONDS || info.seconds > MAX_SECONDS) {
        throw new Error(`lasts ${info.seconds.toFixed(2)} s, expected ${MIN_SECONDS} to ${MAX_SECONDS} s`)
      }
      seconds[file] = info.seconds
    } catch (error) {
      errors.push(`${file} ${error.code === 'ENOENT' ? 'is missing' : error.message}`)
    }
  }

  if (seconds[mp4] && seconds[webp] && Math.abs(seconds[mp4] - seconds[webp]) > MAX_DRIFT) {
    errors.push(`${mp4} lasts ${seconds[mp4].toFixed(2)} s but ${webp} lasts ${seconds[webp].toFixed(2)} s`)
  }
  return errors
}
