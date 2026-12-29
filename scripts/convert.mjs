// Turns one finished clip (square MP4) into the published files with ffmpeg, img2webp and cwebp.
// Everything runs one process at a time with low priority, so it can work next to a render.
import { execFile } from 'node:child_process'
import { mkdirSync, mkdtempSync, readFileSync, readdirSync, renameSync, rmSync } from 'node:fs'
import { basename, dirname, join } from 'node:path'
import { promisify } from 'node:util'
import { mediaFiles } from './media-check.mjs'
import { mp4Info } from './media-info.mjs'

// Exact rounding keeps the dark background the same in the MP4 and WebP files.
const SCALER = 'flags=lanczos+accurate_rnd+full_chroma_int+full_chroma_inp'
const GRID_SIZE = 320
const GRID_FPS = 15

const exec = promisify(execFile)
async function run(tool, args, options) {
  try {
    return await (process.platform === 'win32' ? exec(tool, args, options) : exec('nice', ['-n', '19', tool, ...args], options))
  } catch (error) {
    // nice exits with 127 when the tool does not exist.
    if (error.code === 'ENOENT' || error.code === 127) {
      throw new Error(`${tool} is not installed. On macOS run: brew install ffmpeg webp`)
    }
    throw new Error(`${tool} failed: ${error.stderr?.trim() || error.message}`)
  }
}

const ffmpeg = (source, filter, ...output) =>
  run('ffmpeg', ['-v', 'error', '-y', '-threads', '1', '-i', source, '-filter_threads', '1', '-vf', filter, '-an', '-threads', '1', ...output])

async function animate(source, target, { size, fps, quality, keyframes }, temp) {
  const dir = mkdtempSync(join(temp, 'frames-'))
  await ffmpeg(source, `fps=${fps},scale=${size}:${size}:${SCALER},format=rgb24`, join(dir, '%05d.png'))
  const frames = readdirSync(dir).sort().map((file) => join(dir, file))
  // WebP stores whole milliseconds. Rounding the running time keeps the clip in step with the MP4.
  const at = (i) => Math.round((i * 1000) / fps)
  const inputs = frames.flatMap((frame, i) => ['-lossy', '-q', String(quality), '-m', '4', '-d', String(at(i + 1) - at(i)), frame])
  // Without regular key frames img2webp leaves faint trails on the dark background.
  const [min, max] = keyframes.map(String)
  await run('img2webp', ['-loop', '0', '-kmin', min, '-kmax', max, ...inputs, '-o', target])
}

/**
 * Frame number of the working position, such as the bottom of a squat or the top of a raise.
 * Clips pause there, so this is the middle of the longest pause in a pose far from the first frame.
 */
async function findPosterFrame(source, fps) {
  const side = 96
  const { stdout } = await run('ffmpeg', [
    '-v', 'error', '-threads', '1', '-i', source, '-filter_threads', '1', '-vf', `fps=${fps},scale=${side}:${side}`,
    '-an', '-threads', '1', '-f', 'rawvideo', '-pix_fmt', 'gray', '-',
  ], { encoding: 'buffer', maxBuffer: 64 * 1024 * 1024 })
  const pixels = side * side
  const count = stdout.length / pixels
  const difference = (a, b) => {
    let sum = 0
    for (let i = 0; i < pixels; i++) sum += Math.abs(stdout[a * pixels + i] - stdout[b * pixels + i])
    return sum
  }
  const fromStart = Array.from({ length: count }, (_, frame) => difference(frame, 0))
  const motion = Array.from({ length: count }, (_, frame) => difference(frame, Math.min(frame + 1, count - 1)))
  const farthest = Math.max(...fromStart)
  const isPause = (frame) => motion[frame] <= Math.max(...motion) * 0.15 && fromStart[frame] >= farthest * 0.6

  let best = { from: fromStart.indexOf(farthest), length: 0 }
  for (let from = 0; from < count; from++) {
    let length = 0
    while (from + length < count && isPause(from + length)) length++
    if (length > best.length) best = { from, length }
    from += length
  }
  return best.from + Math.floor(best.length / 2)
}

/** Writes a still of the given frame, or of the working position when no frame is given. Returns the frame number. */
export async function makePoster(source, target, { width: size, fps }, frame) {
  const count = Math.round(mp4Info(readFileSync(source)).seconds * fps)
  const chosen = frame ?? (await findPosterFrame(source, fps))
  if (!Number.isInteger(chosen) || chosen < 0 || chosen >= count) {
    throw new Error(`${basename(source)} has frames 0 to ${count - 1}, not ${chosen}`)
  }
  mkdirSync(dirname(target), { recursive: true })
  const temp = mkdtempSync(join(dirname(target), '.convert-'))
  try {
    const png = join(temp, 'poster.png')
    await ffmpeg(source, `fps=${fps},select=eq(n\\,${chosen}),scale=${size}:${size}:${SCALER},format=rgb24`, '-frames:v', '1', png)
    await run('cwebp', ['-quiet', '-q', '85', png, '-o', join(temp, 'poster.webp')])
    renameSync(join(temp, 'poster.webp'), target)
  } finally {
    rmSync(temp, { recursive: true, force: true })
  }
  return chosen
}

/** Writes <id>.mp4, <id>.webp and <id>-poster.webp to outDir. */
export async function convertClip(source, id, outDir, output, posterFrame) {
  const { width: size, fps } = output
  const info = mp4Info(readFileSync(source))
  if (info.width !== info.height || info.width < size) {
    throw new Error(`${basename(source)} is ${info.width}x${info.height}, expected a square clip of at least ${size}x${size}`)
  }
  mkdirSync(outDir, { recursive: true })
  const temp = mkdtempSync(join(outDir, '.convert-'))
  try {
    const [mp4, webp, poster] = mediaFiles(id)
    await ffmpeg(
      source, `fps=${fps},scale=${size}:${size}:${SCALER}`,
      '-c:v', 'libx264', '-preset', 'veryslow', '-crf', '20', '-pix_fmt', 'yuv420p',
      '-map_metadata', '-1', '-fflags', '+bitexact', '-flags:v', '+bitexact', '-movflags', '+faststart',
      join(temp, mp4),
    )
    await animate(source, join(temp, webp), { size, fps, quality: 75, keyframes: [9, 15] }, temp)
    await makePoster(source, join(temp, poster), output, posterFrame)
    for (const file of [mp4, webp, poster]) renameSync(join(temp, file), join(outDir, file))
  } finally {
    rmSync(temp, { recursive: true, force: true })
  }
}

/** Small animated WebP for the grid at the top of README.md; GitHub does not play video files there. */
export async function makeGridClip(source, target) {
  mkdirSync(dirname(target), { recursive: true })
  const temp = mkdtempSync(join(dirname(target), '.convert-'))
  try {
    await animate(source, join(temp, 'grid.webp'), { size: GRID_SIZE, fps: GRID_FPS, quality: 80, keyframes: [3, 5] }, temp)
    renameSync(join(temp, 'grid.webp'), target)
  } finally {
    rmSync(temp, { recursive: true, force: true })
  }
}
