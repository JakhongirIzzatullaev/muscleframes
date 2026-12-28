import { exercises, VERSION } from './generated.js'
import type { ExerciseId } from './generated.js'
import type { Exercise, ExerciseFilter, MediaFormat, MediaOptions } from './types.js'

export { exercises, muscleIds } from './generated.js'
export type { Equipment, ExerciseId, MuscleId } from './generated.js'
export type { Exercise, ExerciseFilter, MediaFormat, MediaOptions } from './types.js'

/** Ready-made credit line required by CC BY 4.0. */
export const ATTRIBUTION =
  'Exercise animations and data: MuscleFrames by Jakhongir Izzatullaev (https://github.com/JakhongirIzzatullaev/muscleframes), licensed under CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/).'

/** jsDelivr address of the media folder, pinned to the release tag of this package version. */
export const DEFAULT_MEDIA_BASE = `https://cdn.jsdelivr.net/gh/JakhongirIzzatullaev/muscleframes@v${VERSION}/media`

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
 * URL of a media file. Pass mediaBase to load the files from your own hosting.
 * The jsDelivr default is meant for tests and demos, not for production.
 * Returns null for unknown ids and for animations that are not ready yet.
 */
export function mediaUrl(
  id: ExerciseId | (string & {}),
  format: MediaFormat,
  { mediaBase = DEFAULT_MEDIA_BASE }: MediaOptions = {},
): string | null {
  if (byId.get(id)?.status !== 'ready') return null
  return `${mediaBase.replace(/\/+$/, '')}/${id}/${id}${SUFFIX[format]}`
}
