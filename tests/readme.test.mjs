import assert from 'node:assert/strict'
import { readFileSync, readdirSync } from 'node:fs'
import { test } from 'node:test'
import { exampleOf, featuredOf } from '../scripts/featured.mjs'
import { gridFile, renderReadme } from '../scripts/readme.mjs'

const read = (path) => readFileSync(new URL(path, import.meta.url), 'utf8')
const { exercises } = JSON.parse(read('../data/exercises.json'))
const labels = JSON.parse(read('../data/labels.json'))

test('counts and links only ready exercises', () => {
  const [first, ...rest] = exercises.map(({ media, ...e }) => ({ ...e, status: 'planned' }))
  const media = { mp4: 'media/x.mp4', webp: 'media/x.webp', poster: 'media/x-poster.webp' }
  const text = renderReadme(read('../README.md'), [{ ...first, status: 'ready', media }, ...rest], labels)
  assert.match(text, new RegExp(`\\*\\*1 of ${exercises.length} animations are ready`))
  assert.equal(text.match(/\| Coming soon \|/g).length, exercises.length - 1)
  assert.equal(text.match(/href="media\/x\.mp4"/g).length, 2) // grid and table
})

test('drops the count of missing animations once all are ready', () => {
  const media = { mp4: 'media/x.mp4', webp: 'media/x.webp', poster: 'media/x-poster.webp' }
  const text = renderReadme(read('../README.md'), exercises.map((e) => ({ ...e, status: 'ready', media })), labels)
  assert.match(text, new RegExp(`\\*\\*${exercises.length} exercises, all animated\\.`))
  assert.doesNotMatch(text, /Coming soon|animations are ready/)
})

const withReady = (...ids) => exercises.map((e) => ({ id: e.id, status: ids.includes(e.id) ? 'ready' : 'planned' }))
const others = exercises.map((e) => e.id).filter((id) => id !== 'push-up')

test('fills whole grid rows from ready exercises only', () => {
  for (const [ready, shown] of [[0, 0], [3, 3], [5, 4], [7, 4], [8, 8], [30, 8]]) {
    const ids = others.slice(0, ready)
    const featured = featuredOf(withReady(...ids)).map((e) => e.id)
    assert.equal(featured.length, shown)
    assert.ok(featured.every((id) => ids.includes(id)))
  }
})

test('uses a ready exercise in the examples', () => {
  assert.equal(exampleOf(withReady('push-up', 'plank')).id, 'push-up')
  assert.equal(exampleOf(withReady('plank')).id, 'plank')
  assert.equal(exampleOf(withReady()).id, 'push-up')
})

test('docs/grid holds exactly the clips of the README grid', () => {
  const files = readdirSync(new URL('../docs/grid', import.meta.url)).filter((f) => f.endsWith('.webp')).map((f) => `docs/grid/${f}`)
  assert.deepEqual(files.sort(), featuredOf(exercises).map((e) => gridFile(e.id)).sort())
})
