// Regenerates the parts of README.md that come from data/exercises.json.
import { readFileSync, writeFileSync } from 'node:fs'

const readmeUrl = new URL('../README.md', import.meta.url)
const readJson = (path) => JSON.parse(readFileSync(new URL(path, import.meta.url), 'utf8'))
const { exercises } = readJson('../data/exercises.json')
const labels = readJson('../data/labels.json')

const label = (map, id) => {
  if (!map[id]) throw new Error(`No label for "${id}" in data/labels.json`)
  return map[id]
}
const ready = exercises.filter((e) => e.status === 'ready').length
const sections = {
  status: `**${ready} of ${exercises.length} animations are ready.**`,
  exercises: [
    '| Exercise | ID | Equipment | Primary muscles | Animation |',
    '| --- | --- | --- | --- | --- |',
    ...exercises.map((e) => {
      const equipment = (e.equipment.length ? e.equipment : ['none']).map((id) => label(labels.equipment, id))
      const primary = e.primary.map((id) => label(labels.muscles, id))
      return `| ${e.name} | \`${e.id}\` | ${equipment.join(', ')} | ${primary.join(', ')} | ${e.status === 'ready' ? 'Ready' : 'Planned'} |`
    }),
  ].join('\n'),
}

const current = readFileSync(readmeUrl, 'utf8')
let next = current
for (const [name, body] of Object.entries(sections)) {
  const pattern = new RegExp(`(<!-- ${name}:start -->\\n)[\\s\\S]*?(\\n?<!-- ${name}:end -->)`)
  if (!pattern.test(next)) throw new Error(`README.md has no ${name} markers`)
  next = next.replace(pattern, () => `<!-- ${name}:start -->\n${body}\n<!-- ${name}:end -->`)
}

if (process.argv.includes('--check')) {
  if (next !== current) {
    console.error('✗ README.md is out of date. Run: npm run readme')
    process.exit(1)
  }
  console.log(`✓ README.md is up to date (${ready} ready)`)
} else {
  writeFileSync(readmeUrl, next)
  console.log('README.md updated')
}
