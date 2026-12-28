import assert from 'node:assert/strict'
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, beforeEach, test } from 'node:test'
import { mp4Info, webpInfo } from '../scripts/media-size.mjs'
import { mediaFiles, validate } from '../scripts/validate.mjs'

const source = readFileSync(new URL('../data/exercises.json', import.meta.url), 'utf8')
let data
let media

beforeEach(() => {
  data = JSON.parse(source)
  media = mkdtempSync(join(tmpdir(), 'mf-test-'))
})
afterEach(() => rmSync(media, { recursive: true, force: true }))

// Header-only buffers: enough for the parser, not playable media.
const box = (type, ...parts) => {
  const body = Buffer.concat(parts)
  const head = Buffer.alloc(8)
  head.writeUInt32BE(body.length + 8)
  head.write(type, 4, 'latin1')
  return Buffer.concat([head, body])
}
const mp4 = (width, height) => {
  const tkhd = Buffer.alloc(84)
  tkhd.writeUInt32BE(width * 65536, 76)
  tkhd.writeUInt32BE(height * 65536, 80)
  const audio = box('trak', box('tkhd', Buffer.alloc(84)))
  return Buffer.concat([box('ftyp', Buffer.from('isom')), box('moov', audio, box('trak', box('tkhd', tkhd)))])
}
const webp = (width, height, animated) => {
  const buf = Buffer.alloc(30)
  buf.write('RIFF', 0, 'latin1')
  buf.write('WEBPVP8X', 8, 'latin1')
  buf[20] = animated ? 0x02 : 0
  buf.writeUIntLE(width - 1, 24, 3)
  buf.writeUIntLE(height - 1, 27, 3)
  return buf
}
const addMedia = (id, size = 720) => {
  mkdirSync(join(media, id))
  const [video, animation, poster] = mediaFiles(id)
  writeFileSync(join(media, id, video), mp4(size, size))
  writeFileSync(join(media, id, animation), webp(size, size, true))
  writeFileSync(join(media, id, poster), webp(size, size, false))
}
const expectError = (pattern) => assert.match(validate(data, media).join('\n'), pattern)

test('the dataset is valid and has 40 exercises', () => {
  assert.equal(data.exercises.length, 40)
  assert.deepEqual(validate(data, media), [])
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
  data.exercises[0].status = 'ready'
  assert.equal(validate(data, media).filter((e) => /is missing/.test(e)).length, 3)
})

test('ready accepts 720x720 media and rejects other sizes', () => {
  data.exercises[0].status = 'ready'
  addMedia(data.exercises[0].id)
  assert.deepEqual(validate(data, media), [])

  data.exercises[1].status = 'ready'
  addMedia(data.exercises[1].id, 1080)
  assert.equal(validate(data, media).filter((e) => /is 1080x1080, expected 720x720/.test(e)).length, 3)
})

test('rejects unreadable media', () => {
  const { id } = data.exercises[0]
  data.exercises[0].status = 'ready'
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
