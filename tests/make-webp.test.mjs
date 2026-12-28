import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { test } from 'node:test'
import { crc32, deflateSync } from 'node:zlib'
import { makeWebp } from '../scripts/make-webp.mjs'
import { webpInfo } from '../scripts/media-info.mjs'

const installed = ['img2webp', 'cwebp'].every((tool) => !spawnSync(tool, ['-version']).error)

function png(size, shade) {
  const chunk = (type, body) => {
    const data = Buffer.concat([Buffer.from(type), body])
    const out = Buffer.alloc(data.length + 8)
    out.writeUInt32BE(body.length)
    data.copy(out, 4)
    out.writeUInt32BE(crc32(data), data.length + 4)
    return out
  }
  const header = Buffer.alloc(13)
  header.writeUInt32BE(size, 0)
  header.writeUInt32BE(size, 4)
  header[8] = 8 // 8-bit grayscale
  const rows = Buffer.alloc((size + 1) * size, shade)
  for (let y = 0; y < size; y++) rows[y * (size + 1)] = 0
  return Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    chunk('IHDR', header), chunk('IDAT', deflateSync(rows)), chunk('IEND', Buffer.alloc(0)),
  ])
}

for (const size of [720, 1080]) {
  test(`builds 720x720 WebP files from ${size}px frames`, { skip: !installed && 'WebP tools are not installed' }, async (t) => {
    const frames = mkdtempSync(join(tmpdir(), 'mf-frames-'))
    const out = mkdtempSync(join(tmpdir(), 'mf-out-'))
    t.after(() => [frames, out].forEach((dir) => rmSync(dir, { recursive: true, force: true })))
    for (let i = 1; i <= 10; i++) writeFileSync(join(frames, `${i}.png`), png(size, i * 20))
    await makeWebp(frames, 'push-up', out)
    assert.deepEqual(readdirSync(out).sort(), ['push-up-poster.webp', 'push-up.webp'])
    const animation = webpInfo(readFileSync(join(out, 'push-up.webp')))
    assert.deepEqual(animation, { width: 720, height: 720, animated: true, seconds: 0.333 })
    const { width, height, animated } = webpInfo(readFileSync(join(out, 'push-up-poster.webp')))
    assert.deepEqual({ width, height, animated }, { width: 720, height: 720, animated: false })
  })
}

test('refuses unknown ids', async () => {
  await assert.rejects(makeWebp('.', 'nope', '.'), /unknown exercise id/)
})
