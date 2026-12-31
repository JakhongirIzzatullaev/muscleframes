import assert from 'node:assert/strict'
import { test } from 'node:test'
import { exercisePage, headTags, pathFromHash, videoData } from '../scripts/pages.mjs'

const media = { mp4: 'media/x/x.mp4', webp: 'media/x/x.webp', poster: 'media/x/x-poster.webp' }
const exercise = { id: 'x', name: 'A "B" <C> & D', primary: ['chest'], media }
const label = (id) => id

test('old hash links lead to the new pages', () => {
  assert.equal(pathFromHash('#/exercise/push-up'), '/exercises/push-up/')
  assert.equal(pathFromHash('#/'), '/')
  assert.equal(pathFromHash(''), undefined)
  assert.equal(pathFromHash('#custom-title'), undefined)
  // Nothing from the address may leave the site.
  assert.equal(pathFromHash('#/exercise///example.com'), '/')
  assert.equal(pathFromHash('#/exercise/../../x'), '/')
})

test('escapes names in head tags and structured data', () => {
  const page = exercisePage(exercise, label)
  assert.match(headTags(page), /<title data-page>A &#34;B&#34; &#60;C&#62; &#38; D: /)
  const script = videoData({ ...exercise, name: '</script><b>' }, page, 3)
  assert.equal(script.match(/<\/script>/g).length, 1)
})

test('a planned exercise has a page but no video', () => {
  const planned = { ...exercise, media: undefined }
  const page = exercisePage(planned, label)
  assert.match(page.description, /coming soon/)
  assert.doesNotMatch(headTags(page), /og:video|\.mp4/)
  assert.equal(videoData(planned, page, 0), '')
})
