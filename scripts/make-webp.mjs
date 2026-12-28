// npm run make-webp -- <frames folder> <id> <output folder>
// Builds <id>.webp and <id>-poster.webp from numbered PNG frames with img2webp and cwebp.
import { execFile } from 'node:child_process'
import { mkdirSync, mkdtempSync, readFileSync, readdirSync, renameSync, rmSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { promisify } from 'node:util'

const run = promisify(execFile)
const { output, exercises } = JSON.parse(readFileSync(new URL('../data/exercises.json', import.meta.url), 'utf8'))
const PARALLEL = 4

function pngSize(path) {
  const buf = readFileSync(path)
  if (buf.length < 24 || buf.toString('latin1', 1, 4) !== 'PNG') throw new Error(`${path} is not a PNG file`)
  return { width: buf.readUInt32BE(16), height: buf.readUInt32BE(20) }
}

export async function makeWebp(framesDir, id, outDir) {
  if (!exercises.some((e) => e.id === id)) throw new Error(`unknown exercise id "${id}"`)
  const frames = readdirSync(framesDir)
    .filter((f) => /\.png$/i.test(f))
    .sort((a, b) => a.localeCompare(b, 'en', { numeric: true }))
    .map((f) => join(framesDir, f))
  if (frames.length < 2) throw new Error('need at least two PNG frames')

  const size = pngSize(frames[0])
  for (const frame of frames) {
    const { width, height } = pngSize(frame)
    if (width !== size.width || height !== size.height) throw new Error(`${frame} has a different size`)
  }
  if (size.width * output.height !== size.height * output.width || size.width < output.width) {
    throw new Error(`frames are ${size.width}x${size.height}; use ${output.width}x${output.height} or larger with the same shape`)
  }

  mkdirSync(outDir, { recursive: true })
  const temp = mkdtempSync(join(outDir, '.make-webp-'))
  try {
    const resize = size.width === output.width ? [] : ['-resize', String(output.width), String(output.height)]
    let inputs = frames
    if (resize.length) {
      // img2webp cannot resize, so scale each frame without loss first.
      inputs = frames.map((_, i) => join(temp, `${i}.webp`))
      let next = 0
      const worker = async () => {
        while (next < frames.length) {
          const i = next++
          await run('cwebp', ['-quiet', '-lossless', '-z', '1', ...resize, frames[i], '-o', inputs[i]])
        }
      }
      await Promise.all(Array.from({ length: PARALLEL }, worker))
    }

    // WebP stores whole milliseconds. Rounding the running time keeps the clip in step with the MP4.
    const at = (i) => Math.round((i * 1000) / output.fps)
    const animation = join(temp, 'animation.webp')
    const poster = join(temp, 'poster.webp')
    await Promise.all([
      run('img2webp', ['-loop', '0', ...inputs.flatMap((f, i) => ['-lossy', '-q', '75', '-d', String(at(i + 1) - at(i)), f]), '-o', animation]),
      run('cwebp', ['-quiet', '-q', '85', ...resize, frames[0], '-o', poster]),
    ])
    renameSync(animation, join(outDir, `${id}.webp`))
    renameSync(poster, join(outDir, `${id}-poster.webp`))
  } finally {
    rmSync(temp, { recursive: true, force: true })
  }
  return frames.length
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const [frames, id, out, ...rest] = process.argv.slice(2)
  if (!out || rest.length) {
    console.error('Usage: npm run make-webp -- <frames folder> <id> <output folder>')
    process.exit(2)
  }
  const from = process.env.INIT_CWD ?? '.'
  try {
    const count = await makeWebp(resolve(from, frames), id, resolve(from, out))
    console.log(`✓ ${id}.webp and ${id}-poster.webp built from ${count} frames`)
  } catch (error) {
    const missing = error.code === 'ENOENT' && error.syscall?.startsWith('spawn')
    console.error(`✗ ${missing ? `${error.path} is not installed. On macOS run: brew install webp` : error.message}`)
    process.exit(1)
  }
}
