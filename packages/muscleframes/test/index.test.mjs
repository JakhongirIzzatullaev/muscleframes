import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { DEFAULT_MEDIA_BASE, exercises, filterExercises, getExercise, mediaUrl, muscleIds } from '../dist/index.js'

const source = JSON.parse(readFileSync(new URL('../../../data/exercises.json', import.meta.url), 'utf8'))
const pkg = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8'))

test('ships the same data as data/exercises.json', () => {
  assert.deepEqual(exercises, source.exercises)
  assert.deepEqual(muscleIds, source.muscle_ids)
})

test('has no runtime dependencies', () => {
  assert.equal(pkg.dependencies, undefined)
  assert.equal(pkg.peerDependencies, undefined)
})

test('getExercise finds by id', () => {
  assert.equal(getExercise('push-up').name, 'Push-Up')
  assert.equal(getExercise('nope'), undefined)
})

test('filterExercises filters by muscle', () => {
  const chest = filterExercises({ muscle: 'chest' })
  assert.ok(chest.some((e) => e.id === 'bench-dip'))
  const primary = filterExercises({ muscle: 'chest', primaryOnly: true })
  assert.ok(primary.length < chest.length)
  assert.ok(primary.every((e) => e.primary.includes('chest')))
})

test('filterExercises filters by equipment and combines conditions', () => {
  assert.ok(filterExercises({ equipment: 'none' }).every((e) => e.equipment.length === 0))
  assert.deepEqual(filterExercises({ equipment: 'pull_up_bar' }).map((e) => e.id), ['pull-up'])
  assert.deepEqual(filterExercises({ muscle: 'triceps', equipment: 'none' }).map((e) => e.id), ['push-up'])
  assert.equal(filterExercises().length, exercises.length)
})

test('mediaUrl returns null for planned and unknown exercises', () => {
  assert.equal(mediaUrl('nope', 'mp4'), null)
  for (const e of exercises.filter((x) => x.status === 'planned')) assert.equal(mediaUrl(e.id, 'mp4'), null)
})

test('mediaUrl builds pinned jsDelivr URLs for ready exercises', (t) => {
  const exercise = getExercise('push-up')
  const { status } = exercise
  t.after(() => { exercise.status = status })
  exercise.status = 'ready'
  const base = `https://cdn.jsdelivr.net/gh/JakhongirIzzatullaev/muscleframes@v${pkg.version}/media/push-up/push-up`
  assert.equal(mediaUrl('push-up', 'mp4'), `${base}.mp4`)
  assert.equal(mediaUrl('push-up', 'webp'), `${base}.webp`)
  assert.equal(mediaUrl('push-up', 'poster'), `${base}-poster.webp`)
  assert.equal(mediaUrl('push-up', 'mp4', { mediaBase: DEFAULT_MEDIA_BASE }), `${base}.mp4`)
  assert.equal(mediaUrl('push-up', 'mp4', {}), `${base}.mp4`)
  for (const mediaBase of ['https://cdn.example.com/mf', 'https://cdn.example.com/mf/']) {
    assert.equal(mediaUrl('push-up', 'webp', { mediaBase }), 'https://cdn.example.com/mf/push-up/push-up.webp')
  }
})
