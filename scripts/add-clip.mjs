// npm run add-clip -- <id>.mp4 | <folder> [--replace] [--poster <frame>|auto]
// Converts finished clips, checks the result, copies it to media/<id>/ and updates the data and README.md.
// A folder may hold clips that are already published; they are skipped unless --replace is given.
// --poster picks the still by frame number (30 per second). For published clips it rebuilds only the still.
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, statSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { basename, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { addMedia } from './add-media.mjs'
import { convertClip, makeGridClip, makePoster } from './convert.mjs'
import { featuredOf } from './featured.mjs'
import { gridFile } from './readme.mjs'

const ROOT = fileURLToPath(new URL('..', import.meta.url))

/** Keeps docs/grid in step with the README grid. Clips in `changed` are made again. */
export async function updateGrid(root, changed = []) {
  const { exercises } = JSON.parse(readFileSync(join(root, 'data/exercises.json'), 'utf8'))
  const ids = featuredOf(exercises).map((e) => e.id)
  mkdirSync(join(root, 'docs/grid'), { recursive: true })
  for (const file of readdirSync(join(root, 'docs/grid'))) {
    if (file.endsWith('.webp') && !ids.includes(file.slice(0, -5))) rmSync(join(root, 'docs/grid', file))
  }
  for (const id of ids) {
    if (changed.includes(id) || !existsSync(join(root, gridFile(id)))) {
      await makeGridClip(join(root, 'media', id, `${id}.mp4`), join(root, gridFile(id)))
    }
  }
}

export async function addClips(path, { root = ROOT, replace = false, poster, log = () => {} } = {}) {
  const { exercises, output } = JSON.parse(readFileSync(join(root, 'data/exercises.json'), 'utf8'))
  const status = new Map(exercises.map((e) => [e.id, e.status]))
  const isFolder = statSync(path).isDirectory()
  const clips = (isFolder ? readdirSync(path).filter((f) => /\.mp4$/i.test(f)).sort().map((f) => join(path, f)) : [path])
    .map((file) => ({ file, id: basename(file).replace(/\.mp4$/i, '') }))

  const unknown = clips.filter(({ id }) => !status.has(id))
  if (unknown.length) throw new Error(unknown.map(({ file }) => `${basename(file)}: the file name must be an exercise id from data/exercises.json`).join('\n'))
  const frame = poster === undefined || poster === 'auto' ? undefined : Number(poster)
  if (frame !== undefined && isFolder) throw new Error('--poster with a frame number needs a single clip')

  if (poster !== undefined && !replace) {
    const published = clips.filter(({ id }) => status.get(id) === 'ready')
    for (const { file, id } of published) {
      const used = await makePoster(file, join(root, 'media', id, `${id}-poster.webp`), output, frame)
      log(`${id}: poster from frame ${used}`)
    }
    if (published.length === clips.length) return []
  }
  const todo = clips.filter(({ id }) => replace || !isFolder || status.get(id) !== 'ready')
  if (clips.length > todo.length) log(`${clips.length - todo.length} already published, skipped`)
  if (!todo.length) return []

  const temp = mkdtempSync(join(tmpdir(), 'muscleframes-'))
  try {
    for (const [index, { file, id }] of todo.entries()) {
      if (!replace && status.get(id) === 'ready') throw new Error(`${id} is already published; add --replace to overwrite it`)
      log(`[${index + 1}/${todo.length}] ${id}`)
      await convertClip(file, id, temp, output, frame)
    }
    const ids = addMedia(temp, { root, replace })
    await updateGrid(root, ids)
    return ids
  } finally {
    rmSync(temp, { recursive: true, force: true })
  }
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2)
  const at = args.indexOf('--poster')
  const poster = at < 0 ? undefined : args.splice(at, 2)[1]
  const paths = args.filter((a) => a !== '--replace')
  if (paths.length !== 1 || paths[0].startsWith('-') || (at >= 0 && !/^(\d+|auto)$/.test(poster ?? ''))) {
    console.error('Usage: npm run add-clip -- <id>.mp4 | <folder> [--replace] [--poster <frame>|auto]')
    process.exit(2)
  }
  try {
    // npm changes the working directory; INIT_CWD is where the command was typed.
    const path = resolve(process.env.INIT_CWD ?? '.', paths[0])
    const ids = await addClips(path, { replace: args.includes('--replace'), poster, log: console.log })
    console.log(ids.length ? `✓ ${ids.length} published: ${ids.join(', ')}` : 'Nothing new to publish.')
  } catch (error) {
    console.error(error.message.split('\n').map((line) => `✗ ${line}`).join('\n'))
    process.exit(1)
  }
}
