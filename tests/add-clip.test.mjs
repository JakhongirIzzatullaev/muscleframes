import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, beforeEach, test } from 'node:test'
import { fileURLToPath } from 'node:url'
import { addClips } from '../scripts/add-clip.mjs'
import { mediaFiles } from '../scripts/media-check.mjs'
import { mp4Info, webpInfo } from '../scripts/media-info.mjs'

const REPO = fileURLToPath(new URL('..', import.meta.url))
const ID = 'push-up'
const skip = !['ffmpeg', 'img2webp', 'cwebp'].every((tool) => !spawnSync(tool, ['-version']).error) && 'ffmpeg or the WebP tools are not installed'
let temp
let root
let clip

beforeEach(() => {
  temp = mkdtempSync(join(tmpdir(), 'mf-clip-'))
  root = join(temp, 'repo')
  mkdirSync(join(root, 'media'), { recursive: true })
  cpSync(join(REPO, 'data'), join(root, 'data'), { recursive: true })
  cpSync(join(REPO, 'README.md'), join(root, 'README.md'))
  const path = join(root, 'data/exercises.json')
  const data = JSON.parse(readFileSync(path, 'utf8'))
  for (const e of data.exercises) {
    e.status = 'planned'
    delete e.media
  }
  writeFileSync(path, JSON.stringify(data))
  clip = join(temp, `${ID}.mp4`)
})
afterEach(() => rmSync(temp, { recursive: true, force: true }))

const record = (size, file = clip) =>
  assert.equal(spawnSync('ffmpeg', ['-v', 'error', '-y', '-f', 'lavfi', '-i', `testsrc=size=${size}:rate=30:duration=1`, '-pix_fmt', 'yuv420p', file]).status, 0)
const statusOf = () => JSON.parse(readFileSync(join(root, 'data/exercises.json'), 'utf8')).exercises.find((e) => e.id === ID).status

test('converts and publishes a clip, then skips it in a folder', { skip }, async () => {
  record('1080x1080')
  assert.deepEqual(await addClips(clip, { root }), [ID])
  const [mp4, webp, poster] = mediaFiles(ID).map((file) => readFileSync(join(root, 'media', ID, file)))
  assert.deepEqual(mp4Info(mp4), { width: 720, height: 720, seconds: 1 })
  assert.deepEqual(webpInfo(webp), { width: 720, height: 720, animated: true, seconds: 1 })
  assert.equal(webpInfo(poster).animated, false)
  assert.equal(webpInfo(readFileSync(join(root, `docs/grid/${ID}.webp`))).width, 320)
  assert.deepEqual(readdirSync(join(root, 'docs/grid')), [`${ID}.webp`])
  assert.equal(statusOf(), 'ready')

  await assert.rejects(addClips(clip, { root }), /already published/)
  const folder = join(temp, 'final')
  mkdirSync(folder)
  cpSync(clip, join(folder, `${ID}.mp4`))
  assert.deepEqual(await addClips(folder, { root }), [])
})

test('refuses clips that are too small or not square', { skip }, async () => {
  for (const size of ['480x480', '1280x720']) {
    record(size)
    await assert.rejects(addClips(clip, { root }), /expected a square clip/)
  }
  assert.equal(statusOf(), 'planned')
  assert.equal(existsSync(join(root, 'media', ID)), false)
})

test('refuses file names that are not exercise ids', async () => {
  const path = join(temp, 'pushup.mp4')
  writeFileSync(path, '')
  await assert.rejects(addClips(path, { root }), /pushup\.mp4: the file name must be an exercise id/)
})
