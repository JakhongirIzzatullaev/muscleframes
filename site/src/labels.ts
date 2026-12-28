import type { Exercise } from 'muscleframes'
import labels from '../../data/labels.json'

export const muscleLabel = (id: string) => (labels.muscles as Record<string, string>)[id] ?? id
export const equipmentLabel = (id: string) => (labels.equipment as Record<string, string>)[id] ?? id
export const equipmentText = (exercise: Exercise) =>
  exercise.equipment.length ? exercise.equipment.map(equipmentLabel).join(', ') : equipmentLabel('none')
