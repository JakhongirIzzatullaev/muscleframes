// npm run remove-clip -- <id> [<id>...]
// Takes animations back: deletes media/<id>/, marks the exercises as planned and updates README.md.
import { readFileSync, rmSync, writeFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { updateGrid } from './add-clip.mjs'
import { renderReadme } from './readme.mjs'

const ROOT = fileURLToPath(new URL('..', import.meta.url))

export async function removeClips(ids, { root = ROOT } = {}) {
  const dataPath = join(root, 'data/exercises.json')
  const readmePath = join(root, 'README.md')
  const data = JSON.parse(readFileSync(dataPath, 'utf8'))
  const labels = JSON.parse(readFileSync(join(root, 'data/labels.json'), 'utf8'))
  const ready = new Set(data.exercises.filter((e) => e.status === 'ready').map((e) => e.id))
  const wrong = ids.filter((id) => !ready.has(id))
  if (wrong.length) throw new Error(`No published animation: ${wrong.join(', ')}`)

  const exercises = data.exercises.map((e) => {
    if (!ids.includes(e.id)) return e
    const { media, ...rest } = e
    return { ...rest, status: 'planned' }
  })
  const readme = renderReadme(readFileSync(readmePath, 'utf8'), exercises, labels)
  writeFileSync(dataPath, `${JSON.stringify({ ...data, exercises }, null, 2)}\n`)
  writeFileSync(readmePath, readme)
  for (const id of ids) rmSync(join(root, 'media', id), { recursive: true, force: true })
  await updateGrid(root)
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const ids = process.argv.slice(2)
  if (!ids.length || ids.some((id) => id.startsWith('-'))) {
    console.error('Usage: npm run remove-clip -- <id> [<id>...]')
    process.exit(2)
  }
  try {
    await removeClips(ids)
    console.log(`✓ ${ids.length} removed: ${ids.join(', ')}`)
  } catch (error) {
    console.error(`✗ ${error.message}`)
    process.exit(1)
  }
}
