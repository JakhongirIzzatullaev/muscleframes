import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { FEATURED, renderReadme } from '../scripts/readme.mjs'

const read = (path) => readFileSync(new URL(path, import.meta.url), 'utf8')
const { exercises } = JSON.parse(read('../data/exercises.json'))
const labels = JSON.parse(read('../data/labels.json'))

test('counts and links only ready exercises', () => {
  const [first, ...rest] = exercises.map(({ media, ...e }) => ({ ...e, status: 'planned' }))
  const media = { mp4: 'media/x.mp4', webp: 'media/x.webp', poster: 'media/x-poster.webp' }
  const text = renderReadme(read('../README.md'), [{ ...first, status: 'ready', media }, ...rest], labels)
  assert.match(text, new RegExp(`\\*\\*1 of ${exercises.length} animations are ready`))
  assert.equal(text.match(/\| Coming soon \|/g).length, exercises.length - 1)
  assert.equal(text.match(/href="media\/x\.mp4"/g).length, 1 + FEATURED.includes(first.id))
})

test('drops the count of missing animations once all are ready', () => {
  const media = { mp4: 'media/x.mp4', webp: 'media/x.webp', poster: 'media/x-poster.webp' }
  const text = renderReadme(read('../README.md'), exercises.map((e) => ({ ...e, status: 'ready', media })), labels)
  assert.match(text, new RegExp(`\\*\\*${exercises.length} exercises, all animated\\.`))
  assert.doesNotMatch(text, /Coming soon|animations are ready/)
})

test('featured ids exist', () => {
  for (const id of FEATURED) assert.ok(exercises.some((e) => e.id === id), id)
})
