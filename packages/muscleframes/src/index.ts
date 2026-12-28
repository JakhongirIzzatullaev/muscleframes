import { exercises, VERSION } from './generated.js'
import type { ExerciseId } from './generated.js'
import type { Exercise, ExerciseFilter, MediaFormat } from './types.js'

export { exercises, muscleIds } from './generated.js'
export type { Equipment, ExerciseId, MuscleId } from './generated.js'
export type { Exercise, ExerciseFilter, MediaFormat } from './types.js'

/** Ready-made credit line required by CC BY 4.0. */
export const ATTRIBUTION =
  'Exercise animations and data: MuscleFrames by Jakhongir Izzatullaev (https://github.com/JakhongirIzzatullaev/muscleframes), licensed under CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/).'

const byId = new Map<string, Exercise>(exercises.map((e) => [e.id, e]))
const SUFFIX: Record<MediaFormat, string> = { mp4: '.mp4', webp: '.webp', poster: '-poster.webp' }

export function getExercise(id: ExerciseId): Exercise
export function getExercise(id: string): Exercise | undefined
export function getExercise(id: string): Exercise | undefined {
  return byId.get(id)
}

/** Returns exercises that match every given condition. */
export function filterExercises(filter: ExerciseFilter = {}): Exercise[] {
  const { muscle, equipment, primaryOnly = false } = filter
  return exercises.filter((e) => {
    if (muscle && !e.primary.includes(muscle) && (primaryOnly || !e.secondary.includes(muscle))) return false
    if (equipment === 'none') return e.equipment.length === 0
    return !equipment || e.equipment.includes(equipment)
  })
}

/**
 * jsDelivr URL of a media file, pinned to the release tag of this package version.
 * Returns null for unknown ids and for animations that are not ready yet.
 */
export function mediaUrl(id: ExerciseId | (string & {}), format: MediaFormat): string | null {
  if (byId.get(id)?.status !== 'ready') return null
  return `https://cdn.jsdelivr.net/gh/JakhongirIzzatullaev/muscleframes@v${VERSION}/media/${id}/${id}${SUFFIX[format]}`
}
