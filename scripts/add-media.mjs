// Publishes converted files: checks them, copies them to media/<id>/ and sets the status to "ready".
// Used by add-clip.mjs.
// Nothing in the repository changes unless every check passes.
import { copyFileSync, existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, renameSync, rmSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { checkMedia, mediaFiles, mediaPaths } from './media-check.mjs'
import { renderReadme } from './readme.mjs'
import { validate } from './validate.mjs'

const ROOT = fileURLToPath(new URL('..', import.meta.url))

export class MediaError extends Error {
  constructor(errors) {
    super(errors.join('\n'))
    this.errors = errors
  }
}

function markReady(data, ids) {
  const exercises = data.exercises.map((e) => (ids.has(e.id) ? { ...e, status: 'ready', media: mediaPaths(e.id) } : e))
  return `${JSON.stringify({ ...data, exercises }, null, 2)}\n`
}

export function addMedia(folder, { root = ROOT, replace = false } = {}) {
  const dataPath = join(root, 'data/exercises.json')
  const readmePath = join(root, 'README.md')
  const mediaDir = join(root, 'media')
  const oldData = readFileSync(dataPath, 'utf8')
  const oldReadme = readFileSync(readmePath, 'utf8')
  const data = JSON.parse(oldData)

  const owner = new Map(data.exercises.flatMap((e) => mediaFiles(e.id).map((file) => [file, e.id])))
  const errors = []
  const ids = new Set()
  for (const entry of readdirSync(folder, { withFileTypes: true })) {
    if (entry.name === '.DS_Store') continue
    if (entry.isFile() && owner.has(entry.name)) ids.add(owner.get(entry.name))
    else errors.push(`${entry.name} is not a media file of any exercise`)
  }
  if (!ids.size && !errors.length) errors.push('the folder has no media files')
  for (const id of ids) {
    if (!replace && mediaFiles(id).some((file) => existsSync(join(mediaDir, id, file)))) {
      errors.push(`media/${id}/ already has files; add --replace to overwrite them`)
    }
  }

  const staging = mkdtempSync(join(root, '.add-media-'))
  const undo = []
  try {
    // Check the copies, so a file that changes meanwhile cannot slip through.
    for (const id of ids) {
      for (const file of mediaFiles(id)) {
        if (existsSync(join(folder, file))) copyFileSync(join(folder, file), join(staging, file))
      }
      errors.push(...checkMedia(id, (file) => join(staging, file), data.output))
    }
    if (errors.length) throw new MediaError(errors)

    const newData = markReady(data, ids)
    const parsed = JSON.parse(newData)
    const labels = JSON.parse(readFileSync(join(root, 'data/labels.json'), 'utf8'))
    const newReadme = renderReadme(oldReadme, parsed.exercises, labels)

    for (const id of ids) {
      mkdirSync(join(mediaDir, id), { recursive: true })
      for (const file of mediaFiles(id)) {
        const target = join(mediaDir, id, file)
        const backup = join(staging, `${file}.old`)
        if (existsSync(target)) {
          renameSync(target, backup)
          undo.push(() => renameSync(backup, target))
        }
        renameSync(join(staging, file), target)
        undo.push(() => rmSync(target))
      }
    }
    const problems = validate(parsed, mediaDir)
    if (problems.length) throw new MediaError(problems)

    undo.push(() => writeFileSync(dataPath, oldData))
    writeFileSync(dataPath, newData)
    undo.push(() => writeFileSync(readmePath, oldReadme))
    writeFileSync(readmePath, newReadme)
  } catch (error) {
    for (const step of undo.reverse()) step()
    throw error
  } finally {
    rmSync(staging, { recursive: true, force: true })
  }
  return [...ids]
}
