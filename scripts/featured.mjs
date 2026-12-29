// Which exercises stand in front: the README grid, the first screen of the viewer and the code examples.

const FEATURED = [
  'barbell-back-squat', 'push-up', 'dumbbell-lateral-raise', 'barbell-deadlift',
  'dumbbell-bench-press', 'barbell-bent-over-row', 'dumbbell-reverse-lunge', 'dumbbell-shoulder-press',
]
const EXAMPLE = 'push-up'
const ROW = 4

/**
 * Up to eight ready exercises: the preferred ones first, then others in data order. Full rows of four when possible.
 * @template {{ id: string, status: string }} T
 * @param {readonly T[]} exercises
 * @returns {T[]}
 */
export function featuredOf(exercises) {
  const ready = exercises.filter((e) => e.status === 'ready')
  const preferred = FEATURED.flatMap((id) => ready.find((e) => e.id === id) ?? [])
  const list = [...preferred, ...ready.filter((e) => !FEATURED.includes(e.id))].slice(0, FEATURED.length)
  return list.length < ROW ? list : list.slice(0, list.length - (list.length % ROW))
}

/**
 * The exercise used in the README examples. It is a ready one, so the commands work when pasted.
 * @template {{ id: string, status: string }} T
 * @param {readonly T[]} exercises
 * @returns {T}
 */
export function exampleOf(exercises) {
  const usual = /** @type {T} */ (exercises.find((e) => e.id === EXAMPLE) ?? exercises[0])
  return usual.status === 'ready' ? usual : featuredOf(exercises)[0] ?? usual
}
