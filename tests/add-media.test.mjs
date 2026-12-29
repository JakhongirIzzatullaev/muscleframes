import assert from 'node:assert/strict'
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, beforeEach, test } from 'node:test'
import { fileURLToPath } from 'node:url'
import { addMedia } from '../scripts/add-media.mjs'
import { mediaFiles, mediaPaths } from '../scripts/media-check.mjs'
import { mp4, webp } from './fixtures.mjs'

const REPO = fileURLToPath(new URL('..', import.meta.url))
const A = 'push-up'
const B = 'dumbbell-squat'
let temp
let root
let folder

beforeEach(() => {
  temp = mkdtempSync(join(tmpdir(), 'mf-add-'))
  root = join(temp, 'repo')
  folder = join(temp, 'in')
  mkdirSync(join(root, 'media'), { recursive: true })
  mkdirSync(folder)
  cpSync(join(REPO, 'data'), join(root, 'data'), { recursive: true })
  cpSync(join(REPO, 'README.md'), join(root, 'README.md'))
  // Start from "all planned" however many animations the real set has.
  const path = join(root, 'data/exercises.json')
  const data = JSON.parse(readFileSync(path, 'utf8'))
  for (const e of data.exercises) {
    e.status = 'planned'
    delete e.media
  }
  writeFileSync(path, JSON.stringify(data))
})
afterEach(() => rmSync(temp, { recursive: true, force: true }))

const put = (id, { size = 720, video = 3, animation = 3 } = {}) => {
  const [m, w, p] = mediaFiles(id)
  writeFileSync(join(folder, m), mp4(size, size, video))
  writeFileSync(join(folder, w), webp(size, size, true, animation))
  writeFileSync(join(folder, p), webp(size, size, false))
}
const snapshot = () =>
  Object.fromEntries(
    readdirSync(root, { recursive: true, withFileTypes: true })
      .map((e) => [join(e.parentPath, e.name), e.isFile() ? readFileSync(join(e.parentPath, e.name), 'latin1') : null]),
  )
const refuses = (pattern, options) => {
  const before = snapshot()
  assert.throws(() => addMedia(folder, { root, ...options }), pattern)
  assert.deepEqual(snapshot(), before)
}

test('publishes several exercises and changes only their status', () => {
  const before = JSON.parse(readFileSync(join(root, 'data/exercises.json'), 'utf8'))
  put(A)
  put(B)
  assert.deepEqual(addMedia(folder, { root }).sort(), [B, A].sort())
  for (const id of [A, B]) assert.deepEqual(readdirSync(join(root, 'media', id)).sort(), mediaFiles(id).sort())
  for (const e of before.exercises) if (e.id === A || e.id === B) Object.assign(e, { status: 'ready', media: mediaPaths(e.id) })
  assert.deepEqual(JSON.parse(readFileSync(join(root, 'data/exercises.json'), 'utf8')), before)
  assert.match(readFileSync(join(root, 'README.md'), 'utf8'), /\*\*2 of 40 animations are ready/)
  assert.deepEqual(readdirSync(root).filter((f) => f.startsWith('.add-media')), [])
  assert.ok(existsSync(join(folder, `${A}.mp4`)), 'source files stay in place')
})

test('one bad exercise blocks the whole folder', () => {
  put(A)
  put(B, { size: 1080 })
  refuses(/dumbbell-squat\.mp4 is 1080x1080/)
})

test('refuses a missing file', () => {
  put(A)
  rmSync(join(folder, `${A}-poster.webp`))
  refuses(/push-up-poster\.webp is missing/)
})

test('refuses unknown names and empty folders', () => {
  refuses(/no media files/)
  put(A)
  writeFileSync(join(folder, 'pushup.mp4'), mp4(720, 720))
  refuses(/pushup\.mp4 is not a media file/)
})

test('refuses wrong or mismatched durations', () => {
  put(A, { video: 40, animation: 40 })
  refuses(/lasts 40\.00 s, expected 1 to 15 s/)
  put(A, { video: 3, animation: 4 })
  refuses(/lasts 3\.00 s but push-up\.webp lasts 4\.00 s/)
})

test('refuses files that reveal a local path', () => {
  put(A)
  writeFileSync(join(folder, `${A}-poster.webp`), Buffer.concat([webp(720, 720, false), Buffer.from('/Us' + 'ers/someone/x')]))
  refuses(/path from a local computer/)
})

test('overwrites published files only with replace', () => {
  put(A)
  addMedia(folder, { root })
  put(A, { video: 5, animation: 5 })
  refuses(/already has files/)
  addMedia(folder, { root, replace: true })
  assert.deepEqual(readFileSync(join(root, 'media', A, `${A}.mp4`)), mp4(720, 720, 5))
})

test('rolls back when the final validation fails', () => {
  put(A)
  addMedia(folder, { root })
  mkdirSync(join(root, 'media/stray'))
  put(A, { video: 5, animation: 5 })
  refuses(/media\/stray/, { replace: true })
})
