// Regenerates the parts of README.md that come from the data and from snippets.mjs.
import { readFileSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { snippetsFor } from './snippets.mjs'

/** Exercises shown in the grid at the top, in this order. */
export const FEATURED = [
  'barbell-back-squat', 'push-up', 'dumbbell-lateral-raise', 'barbell-deadlift',
  'dumbbell-bench-press', 'barbell-bent-over-row', 'dumbbell-reverse-lunge', 'dumbbell-shoulder-press',
]
export const gridFile = (id) => `docs/grid/${id}.webp`
const EXAMPLE = 'push-up'

const label = (map, id) => {
  if (!map[id]) throw new Error(`No label for "${id}" in data/labels.json`)
  return map[id]
}

/** A real entry with short arrays on one line and the long texts cut. */
function sampleEntry({ batch, camera, motion, sides, instructions, tips, ...rest }) {
  const { status, media, reviewed, ...start } = rest
  const lines = Object.entries({ ...start, instructions: ['…'], tips: ['…'], status, media, reviewed })
    .filter(([, value]) => value !== undefined)
    .map(([key, value]) => {
      const text = Array.isArray(value)
        ? `[${value.map((v) => JSON.stringify(v)).join(', ')}]`
        : JSON.stringify(value, null, 2).replaceAll('\n', '\n  ')
      return `  "${key}": ${text}`
    })
  return `\`\`\`json\n{\n${lines.join(',\n')}\n}\n\`\`\``
}

export function renderReadme(text, exercises, labels) {
  const ready = exercises.filter((e) => e.status === 'ready')
  const planned = exercises.filter((e) => e.status !== 'ready')
  const muscles = (ids) => ids.map((id) => label(labels.muscles, id)).join(', ')
  const row = (e) => {
    const equipment = (e.equipment.length ? e.equipment : ['none']).map((id) => label(labels.equipment, id)).join(', ')
    const preview = e.media
      ? `<a href="${e.media.mp4}"><img src="${e.media.poster}" width="96" alt="${e.name}"></a>`
      : 'Coming soon'
    const secondary = e.secondary.length ? `<br>${muscles(e.secondary)}` : ''
    return `| ${preview} | **${e.name}**<br>\`${e.id}\` | **${muscles(e.primary)}**${secondary} | ${equipment} |`
  }
  const example = exercises.find((e) => e.id === EXAMPLE)
  const sections = {
    grid: [
      '<p align="center">',
      ...FEATURED.map((id) => ready.find((e) => e.id === id)).filter(Boolean)
        .map((e) => `<a href="${e.media.mp4}"><img src="${gridFile(e.id)}" width="24%" alt="${e.name}"></a>`),
      '</p>',
    ].join('\n'),
    status: planned.length
      ? `**${ready.length} of ${exercises.length} animations are ready.** The data covers all ${exercises.length} exercises.`
      : `**${exercises.length} exercises, all animated.**`,
    code: snippetsFor(example)
      .map(({ name, lang, setup, code }) => `### ${name}\n\n${setup}\n\n\`\`\`${lang}\n${code}\n\`\`\``)
      .join('\n\n'),
    data: sampleEntry(example),
    exercises: [
      '| Preview | Exercise | Muscles | Equipment |',
      '| --- | --- | --- | --- |',
      ...[...ready, ...planned].map(row),
    ].join('\n'),
  }
  for (const [name, body] of Object.entries(sections)) {
    const pattern = new RegExp(`<!-- ${name}:start -->[\\s\\S]*?<!-- ${name}:end -->`)
    if (!pattern.test(text)) throw new Error(`README.md has no ${name} markers`)
    text = text.replace(pattern, () => `<!-- ${name}:start -->\n${body}\n<!-- ${name}:end -->`)
  }
  return text
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const read = (path) => readFileSync(new URL(path, import.meta.url), 'utf8')
  const current = read('../README.md')
  const next = renderReadme(current, JSON.parse(read('../data/exercises.json')).exercises, JSON.parse(read('../data/labels.json')))
  if (!process.argv.includes('--check')) {
    writeFileSync(new URL('../README.md', import.meta.url), next)
    console.log('README.md updated')
  } else if (next === current) {
    console.log('✓ README.md is up to date')
  } else {
    console.error('✗ README.md is out of date. Run: npm run readme')
    process.exit(1)
  }
}
