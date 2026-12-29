import assert from 'node:assert/strict'
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, beforeEach, test } from 'node:test'
import { fileURLToPath } from 'node:url'
import { mediaFiles, mediaPaths } from '../scripts/media-check.mjs'
import { mp4Info, webpInfo } from '../scripts/media-info.mjs'
import { validate } from '../scripts/validate.mjs'
import { mp4, webp } from './fixtures.mjs'

const source = readFileSync(new URL('../data/exercises.json', import.meta.url), 'utf8')
let data
let media

beforeEach(() => {
  data = JSON.parse(source)
  // Start from "all planned" however many animations the real set has.
  for (const exercise of data.exercises) {
    exercise.status = 'planned'
    delete exercise.media
  }
  media = mkdtempSync(join(tmpdir(), 'mf-test-'))
})
afterEach(() => rmSync(media, { recursive: true, force: true }))

const addMedia = (id, size = 720) => {
  mkdirSync(join(media, id))
  const [video, animation, poster] = mediaFiles(id)
  writeFileSync(join(media, id, video), mp4(size, size))
  writeFileSync(join(media, id, animation), webp(size, size, true))
  writeFileSync(join(media, id, poster), webp(size, size, false))
}
const markReady = (exercise) => Object.assign(exercise, { status: 'ready', media: mediaPaths(exercise.id) })
const expectError = (pattern) => assert.match(validate(data, media).join('\n'), pattern)

test('the dataset is valid and has 40 exercises', () => {
  const real = JSON.parse(source)
  assert.equal(real.exercises.length, 40)
  assert.deepEqual(validate(real, fileURLToPath(new URL('../media', import.meta.url))), [])
})

test('rejects duplicate ids', () => {
  data.exercises[1].id = data.exercises[0].id
  expectError(/duplicate id/)
})

test('rejects unknown muscles', () => {
  data.exercises[0].primary = ['wings']
  expectError(/unknown muscle "wings"/)
})

test('rejects schema violations', () => {
  data.exercises[0].instructions = ['Only one step']
  data.exercises[1].status = 'done'
  delete data.exercises[2].tips
  const errors = validate(data, media).join('\n')
  assert.match(errors, /instructions must NOT have fewer than 3/)
  assert.match(errors, /status must be equal to one of/)
  assert.match(errors, /required property 'tips'/)
})

test('ready needs all three files', () => {
  markReady(data.exercises[0])
  assert.equal(validate(data, media).filter((e) => /is missing/.test(e)).length, 3)
})

test('media paths belong to ready exercises only', () => {
  data.exercises[0].status = 'ready'
  expectError(/required property 'media'/)
  data.exercises[0].status = 'planned'
  data.exercises[0].media = mediaPaths(data.exercises[0].id)
  expectError(/must NOT be valid/)
  markReady(data.exercises[0]).media.mp4 = 'media/other/other.mp4'
  expectError(/media\.mp4 must be/)
})

test('ready accepts 720x720 media and rejects other sizes', () => {
  markReady(data.exercises[0])
  addMedia(data.exercises[0].id)
  assert.deepEqual(validate(data, media), [])

  markReady(data.exercises[1])
  addMedia(data.exercises[1].id, 1080)
  assert.equal(validate(data, media).filter((e) => /is 1080x1080, expected 720x720/.test(e)).length, 3)
})

test('rejects unreadable media', () => {
  const { id } = data.exercises[0]
  markReady(data.exercises[0])
  addMedia(id)
  writeFileSync(join(media, id, `${id}.mp4`), 'not a video')
  expectError(/\.mp4 /)
})

test('rejects stray files and folders', () => {
  const { id } = data.exercises[0]
  mkdirSync(join(media, id))
  writeFileSync(join(media, id, 'scene.blend'), '')
  mkdirSync(join(media, 'unknown-exercise'))
  const errors = validate(data, media).join('\n')
  assert.match(errors, /unexpected file .*scene\.blend/)
  assert.match(errors, /unknown-exercise: no exercise/)
})

test('header parsers reject the wrong format', () => {
  assert.throws(() => webpInfo(mp4(720, 720)), /not a WebP/)
  assert.throws(() => mp4Info(webp(720, 720, true)))
})
