// Builds the viewer, then writes one static HTML page per exercise, 404.html and sitemap.xml.
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { build } from 'vite'
import { mp4Info } from '../scripts/media-info.mjs'
import { exercisePath, headTags, sitemap, videoData } from '../scripts/pages.mjs'

const site = fileURLToPath(new URL('.', import.meta.url))
const dist = join(site, 'dist')
const server = join(site, 'node_modules/.prerender')
const { exercises } = JSON.parse(readFileSync(join(site, '../data/exercises.json'), 'utf8'))

await build({ root: site })
await build({ root: site, logLevel: 'warn', build: { ssr: 'src/entry-server.ts', outDir: server, emptyOutDir: true } })
const { render } = await import(pathToFileURL(join(server, 'entry-server.js')).href)

const template = readFileSync(join(dist, 'index.html'), 'utf8')
function write(file, head, html) {
  const text = template.replace('<!--head-->', () => head).replace('<!--app-->', () => html)
  if (text.includes('<!--head-->') || !text.includes(html)) throw new Error(`index.html has no place for ${file}`)
  mkdirSync(dirname(join(dist, file)), { recursive: true })
  writeFileSync(join(dist, file), text)
}

const home = await render('/')
write('index.html', headTags(home.page), home.html)

for (const exercise of exercises) {
  const path = exercisePath(exercise.id)
  const { html, page } = await render(path)
  const seconds = exercise.media ? mp4Info(readFileSync(join(site, '..', exercise.media.mp4))).seconds : 0
  write(`${path.slice(1)}index.html`, [headTags(page), videoData(exercise, page, seconds)].join('\n    '), html)
}

const missing = await render('/404')
write('404.html', '<title data-page>Page not found | MuscleFrames</title>\n    <meta data-page name="robots" content="noindex" />', missing.html)
writeFileSync(join(dist, 'sitemap.xml'), sitemap(exercises))
rmSync(server, { recursive: true, force: true })
console.log(`✓ ${exercises.length + 1} pages, 404.html and sitemap.xml`)
