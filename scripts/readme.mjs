// Regenerates the parts of README.md that come from data/exercises.json.
import { readFileSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const label = (map, id) => {
  if (!map[id]) throw new Error(`No label for "${id}" in data/labels.json`)
  return map[id]
}

export function renderReadme(text, exercises, labels) {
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
