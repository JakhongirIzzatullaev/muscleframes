import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, beforeEach, test } from 'node:test'
import { fileURLToPath } from 'node:url'
import { addClips } from '../scripts/add-clip.mjs'
import { removeClips } from '../scripts/remove-clip.mjs'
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

  await assert.rejects(removeClips([ID, 'plank'], { root }), /No published animation: plank/)
  assert.equal(statusOf(), 'ready')
  await removeClips([ID], { root })
  assert.equal(statusOf(), 'planned')
  assert.equal(existsSync(join(root, 'media', ID)), false)
  assert.deepEqual(readdirSync(join(root, 'docs/grid')), [])
  assert.match(readFileSync(join(root, 'README.md'), 'utf8'), /\*\*0 of 40 animations are ready/)
})

test('takes the poster from the working position or from a given frame', { skip }, async () => {
  // White square that rests at the left, moves to the right, rests there from 0.4 s to 0.8 s and returns.
  const x = "if(lt(t,0.4),0,if(lt(t,0.8),480,0))"
  const draw = `color=black:size=720x720:rate=30:duration=1.2[b];color=white:size=240x240:rate=30:duration=1.2[w];[b][w]overlay=x='${x}':y=240`
  assert.equal(spawnSync('ffmpeg', ['-v', 'error', '-f', 'lavfi', '-i', draw, '-pix_fmt', 'yuv420p', clip]).status, 0)
  const frames = []
  const log = (line) => frames.push(Number(/poster from frame (\d+)/.exec(line)?.[1]))
  await addClips(clip, { root })
  const poster = join(root, 'media', ID, `${ID}-poster.webp`)
  const automatic = readFileSync(poster)
  const video = readFileSync(join(root, 'media', ID, `${ID}.mp4`))

  await addClips(clip, { root, poster: '0', log })
  assert.notDeepEqual(readFileSync(poster), automatic)
  await addClips(clip, { root, poster: 'auto', log })
  assert.deepEqual(readFileSync(poster), automatic)
  assert.equal(frames[0], 0)
  assert.ok(frames[1] >= 16 && frames[1] <= 19, `frame ${frames[1]}`)
  assert.deepEqual(readFileSync(join(root, 'media', ID, `${ID}.mp4`)), video)
  await assert.rejects(addClips(clip, { root, poster: '999' }), /has frames 0 to 35, not 999/)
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
