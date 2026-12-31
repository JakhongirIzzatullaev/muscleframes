// Checks site/dist. Runs at the end of `npm run build:site`.
import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'
import { test } from 'node:test'
import { exercisePath, SITE_URL } from '../../scripts/pages.mjs'

const dist = new URL('../../site/dist/', import.meta.url)
const read = (path) => readFileSync(new URL(path, dist), 'utf8')
const { exercises } = JSON.parse(readFileSync(new URL('../../data/exercises.json', import.meta.url), 'utf8'))
const { muscles } = JSON.parse(readFileSync(new URL('../../data/labels.json', import.meta.url), 'utf8'))

const count = (text, pattern) => text.match(pattern)?.length ?? 0
const url = (id) => SITE_URL + exercisePath(id).slice(1)
const text = (html) => html.replace(/<!--.*?-->/g, '').replace(/&#39;/g, "'").replace(/&quot;/g, '"').replace(/&amp;/g, '&')
/** The file in site/dist behind an address of the site. */
const file = (address) => new URL(address.replace(SITE_URL, '').replace(new URL(SITE_URL).pathname, ''), dist)

test('every exercise has a complete static page', () => {
  const titles = new Set()
  const descriptions = new Set()
  for (const e of exercises) {
    const html = text(read(`${exercisePath(e.id).slice(1)}index.html`))
    assert.equal(count(html, /<title/g), 1, e.id)
    assert.equal(count(html, /<h1>/g), 1, e.id)
    assert.ok(html.includes(`<h1>${e.name}</h1>`), e.id)
    assert.ok(html.includes(`rel="canonical" href="${url(e.id)}"`), e.id)
    assert.ok(html.includes(`property="og:url" content="${url(e.id)}"`), e.id)
    for (const part of [...e.instructions, ...e.tips, ...[...e.primary, ...e.secondary].map((id) => muscles[id])]) {
      assert.ok(html.includes(part), `${e.id}: ${part}`)
    }
    titles.add(/<title[^>]*>(.*?)<\/title>/.exec(html)[1])
    descriptions.add(/name="description" content="(.*?)"/.exec(html)[1])

    const script = /<script[^>]*ld\+json">(.*?)<\/script>/.exec(html)
    if (e.status !== 'ready') {
      assert.equal(script, null, e.id)
      continue
    }
    const [, video, poster] = /<video src="(.*?)" poster="(.*?)"/.exec(html)
    const data = JSON.parse(script[1])
    assert.equal(data['@type'], 'VideoObject')
    assert.match(data.uploadDate, /^\d{4}-\d\d-\d\dT.*[+-]\d\d:\d\d$/)
    assert.match(data.duration, /^PT\d+S$/)
    for (const address of [video, poster, data.contentUrl, data.thumbnailUrl[0]]) assert.ok(existsSync(file(address)), address)
  }
  assert.equal(titles.size, exercises.length)
  assert.equal(descriptions.size, exercises.length)
})

test('the home page links to every exercise', () => {
  const html = read('index.html')
  assert.ok(html.includes(`rel="canonical" href="${SITE_URL}"`))
  for (const e of exercises) assert.ok(html.includes(`href="${new URL(url(e.id)).pathname}"`), e.id)
})

test('the sitemap lists the home page and every exercise once', () => {
  const urls = [...read('sitemap.xml').matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => m[1])
  assert.deepEqual(urls, [SITE_URL, ...exercises.map((e) => url(e.id))])
})

test('the page for wrong addresses is not indexed', () => {
  assert.match(read('404.html'), /name="robots" content="noindex"/)
})
