// Turns one finished clip (square MP4) into the published files with ffmpeg, img2webp and cwebp.
// Everything runs one process at a time with low priority, so it can work next to a render.
import { execFile } from 'node:child_process'
import { mkdirSync, mkdtempSync, readFileSync, readdirSync, renameSync, rmSync } from 'node:fs'
import { basename, join } from 'node:path'
import { promisify } from 'node:util'
import { mediaFiles } from './media-check.mjs'
import { mp4Info } from './media-info.mjs'

// Exact rounding keeps the dark background the same in the MP4 and WebP files.
const SCALER = 'flags=lanczos+accurate_rnd+full_chroma_int+full_chroma_inp'
const GRID_SIZE = 320
const GRID_FPS = 15

const exec = promisify(execFile)
export async function run(tool, args) {
  try {
    await (process.platform === 'win32' ? exec(tool, args) : exec('nice', ['-n', '19', tool, ...args]))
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
  return frames[0]
}

/** Writes <id>.mp4, <id>.webp and <id>-poster.webp to outDir. */
export async function convertClip(source, id, outDir, { width: size, fps }) {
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
    const first = await animate(source, join(temp, webp), { size, fps, quality: 75, keyframes: [9, 15] }, temp)
    await run('cwebp', ['-quiet', '-q', '85', first, '-o', join(temp, poster)])
    for (const file of [mp4, webp, poster]) renameSync(join(temp, file), join(outDir, file))
  } finally {
    rmSync(temp, { recursive: true, force: true })
  }
}

/** Small animated WebP for the grid at the top of README.md; GitHub does not play video files there. */
export async function makeGridClip(source, target) {
  mkdirSync(join(target, '..'), { recursive: true })
  const temp = mkdtempSync(join(target, '..', '.convert-'))
  try {
    await animate(source, join(temp, 'grid.webp'), { size: GRID_SIZE, fps: GRID_FPS, quality: 80, keyframes: [3, 5] }, temp)
    renameSync(join(temp, 'grid.webp'), target)
  } finally {
    rmSync(temp, { recursive: true, force: true })
  }
}
