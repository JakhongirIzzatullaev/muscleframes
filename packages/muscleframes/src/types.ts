import type { Equipment, ExerciseId, MuscleId } from './generated.js'

export interface Exercise {
  readonly id: ExerciseId
  readonly name: string
  /** Production batch the animation belongs to. */
  readonly batch: number
  /** Empty for bodyweight exercises. */
  readonly equipment: readonly Equipment[]
  readonly primary: readonly MuscleId[]
  readonly secondary: readonly MuscleId[]
  readonly camera: 'front' | 'side' | 'three_quarter_front' | 'three_quarter_back'
  readonly motion: 'reps' | 'hold'
  readonly sides: 'both' | 'alternating' | 'left' | 'right'
  readonly aliases: readonly string[]
  readonly instructions: readonly string[]
  readonly tips: readonly string[]
  /** "planned" means the animation is coming soon. */
  readonly status: 'planned' | 'ready'
  /** Paths from the repository root. Present only when the status is "ready". */
  readonly media?: Readonly<Record<MediaFormat, string>>
  /** True once a person has checked the texts against the animation. */
  readonly reviewed: boolean
}

export type MediaFormat = 'mp4' | 'webp' | 'poster'

export interface MediaOptions {
  /** Address of the media folder, without the exercise id. Defaults to DEFAULT_MEDIA_BASE. */
  mediaBase?: string
}

export interface ExerciseFilter {
  /** Matches primary and secondary muscles unless primaryOnly is set. */
  muscle?: MuscleId
  primaryOnly?: boolean
  /** Exercises that use this item. "none" selects bodyweight exercises. */
  equipment?: Equipment | 'none'
}
