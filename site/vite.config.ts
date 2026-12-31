import { cpSync, createReadStream, existsSync, statSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import vue from '@vitejs/plugin-vue'
import { defineConfig, type Plugin } from 'vite'
import { SITE_URL } from '../scripts/pages.mjs'

const root = fileURLToPath(new URL('..', import.meta.url))
const mediaDir = join(root, 'media')
/** Pages in subfolders need absolute paths, so the viewer knows its folder on the host. */
const base = new URL(SITE_URL).pathname

/** Serves the repository's media folder under the base path in development and copies it into the build, with the social image. */
function media(): Plugin {
  let outDir = ''
  let prerender = false
  return {
    name: 'muscleframes-media',
    configResolved(config) {
      outDir = resolve(config.root, config.build.outDir)
      prerender = Boolean(config.build.ssr)
    },
    configureServer(server) {
      server.middlewares.use(`${base}media`, (req, res, next) => {
        const file = join(mediaDir, decodeURIComponent((req.url ?? '').split('?')[0]!))
        if (!file.startsWith(mediaDir) || !existsSync(file) || !statSync(file).isFile()) return next()
        const { size } = statSync(file)
        res.setHeader('Content-Type', file.endsWith('.mp4') ? 'video/mp4' : 'image/webp')
        res.setHeader('Accept-Ranges', 'bytes')
        // Safari plays video only when the server answers range requests.
        const range = /^bytes=(\d+)-(\d*)$/.exec(req.headers.range ?? '')
        const start = range ? Number(range[1]) : 0
        const end = range?.[2] ? Math.min(Number(range[2]), size - 1) : size - 1
        if (start > end) {
          res.writeHead(416, { 'Content-Range': `bytes */${size}` }).end()
          return
        }
        if (range) res.setHeader('Content-Range', `bytes ${start}-${end}/${size}`)
        res.writeHead(range ? 206 : 200, { 'Content-Length': end - start + 1 })
        createReadStream(file, { start, end }).pipe(res)
      })
    },
    writeBundle() {
      if (prerender) return
      cpSync(mediaDir, join(outDir, 'media'), { recursive: true, filter: (path) => !path.endsWith('.DS_Store') })
      cpSync(join(root, 'docs/social-preview.png'), join(outDir, 'social-preview.png'))
    },
  }
}

export default defineConfig({
  base,
  plugins: [vue(), media()],
  // The code examples in ../scripts are shared with README.md.
  server: { fs: { allow: [root] } },
  resolve: {
    alias: { muscleframes: join(root, 'packages/muscleframes/src/index.ts') },
  },
})
