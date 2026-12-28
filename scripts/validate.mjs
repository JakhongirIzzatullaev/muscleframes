import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import Ajv from 'ajv'
import { mp4Info, webpInfo } from './media-size.mjs'

const ROOT = fileURLToPath(new URL('..', import.meta.url))
const schema = JSON.parse(readFileSync(join(ROOT, 'schema/exercise.schema.json'), 'utf8'))
const checkSchema = new Ajv({ allErrors: true }).compile(schema)

const MB = 1024 * 1024
// Default jsDelivr limits for GitHub-hosted files.
const MAX_FILE = 20 * MB
const MAX_TOTAL = 150 * MB

export const mediaFiles = (id) => [`${id}.mp4`, `${id}.webp`, `${id}-poster.webp`]

function checkFile(path, { width, height }) {
  const buf = readFileSync(path)
  const info = path.endsWith('.mp4') ? mp4Info(buf) : webpInfo(buf)
  if (info.width !== width || info.height !== height) {
    throw new Error(`is ${info.width}x${info.height}, expected ${width}x${height}`)
  }
  if (path.endsWith('-poster.webp')) {
    if (info.animated) throw new Error('poster must be a still image')
  } else if (path.endsWith('.webp') && !info.animated) {
    throw new Error('must be an animated WebP')
  }
}

/** Returns a list of problems; an empty list means the dataset is valid. */
export function validate(data, mediaDir) {
  const errors = []
  if (!Array.isArray(data?.exercises) || !Array.isArray(data?.muscle_ids)) {
    return ['data: "exercises" and "muscle_ids" must be arrays']
  }
  const size = { width: data.output?.width, height: data.output?.height }
  if (size.width !== 720 || size.height !== 720) errors.push('data: output must be 720x720')
  if (new Set(data.muscle_ids).size !== data.muscle_ids.length) errors.push('data: duplicate values in muscle_ids')

  const muscles = new Set(data.muscle_ids)
  const ids = new Set()
  const names = new Map()
  let total = 0

  data.exercises.forEach((ex, index) => {
    const label = ex?.id ?? `exercises[${index}]`
    if (!checkSchema(ex)) {
      for (const e of checkSchema.errors) errors.push(`${label}: ${e.instancePath || '/'} ${e.message}`)
      return
    }
    if (ids.has(ex.id)) errors.push(`${label}: duplicate id`)
    ids.add(ex.id)

    for (const name of [ex.name, ...ex.aliases]) {
      const key = name.toLowerCase()
      if (names.has(key)) errors.push(`${label}: name or alias "${name}" is already used by ${names.get(key)}`)
      names.set(key, ex.id)
    }

    for (const muscle of [...ex.primary, ...ex.secondary]) {
      if (!muscles.has(muscle)) errors.push(`${label}: unknown muscle "${muscle}"`)
    }
    for (const muscle of ex.primary) {
      if (ex.secondary.includes(muscle)) errors.push(`${label}: "${muscle}" is both primary and secondary`)
    }

    const dir = join(mediaDir, ex.id)
    const expected = mediaFiles(ex.id)
    for (const file of existsSync(dir) ? readdirSync(dir) : []) {
      if (file !== '.gitkeep' && file !== '.DS_Store' && !expected.includes(file)) {
        errors.push(`${label}: unexpected file media/${ex.id}/${file}`)
      }
    }
    for (const file of expected) {
      const path = join(dir, file)
      if (!existsSync(path)) {
        if (ex.status === 'ready') errors.push(`${label}: status is "ready" but media/${ex.id}/${file} is missing`)
        continue
      }
      const bytes = statSync(path).size
      total += bytes
      if (bytes > MAX_FILE) errors.push(`${label}: ${file} is larger than 20 MB`)
      if (ex.status !== 'ready') continue
      try {
        checkFile(path, size)
      } catch (error) {
        errors.push(`${label}: ${file} ${error.message}`)
      }
    }
  })

  for (const entry of existsSync(mediaDir) ? readdirSync(mediaDir) : []) {
    if (entry !== '.DS_Store' && !ids.has(entry)) errors.push(`media/${entry}: no exercise with this id`)
  }
  if (total > MAX_TOTAL) errors.push('media: total size is over 150 MB')
  return errors
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const data = JSON.parse(readFileSync(join(ROOT, 'data/exercises.json'), 'utf8'))
  const errors = validate(data, join(ROOT, 'media'))
  if (errors.length) {
    console.error(errors.map((e) => `✗ ${e}`).join('\n'))
    console.error(`\n${errors.length} problem(s) found`)
    process.exit(1)
  }
  const ready = data.exercises.filter((e) => e.status === 'ready').length
  console.log(`✓ ${data.exercises.length} exercises valid, ${ready} ready`)
}
