<script lang="ts">
import { ref } from 'vue'
import type { Equipment, MuscleId } from 'muscleframes'

// Module scope keeps the filters when the visitor opens an exercise and comes back.
const query = ref('')
const muscle = ref<MuscleId | ''>('')
const equipment = ref<Equipment | 'none' | ''>('')
</script>

<script setup lang="ts">
import { exercises, filterExercises, muscleIds } from 'muscleframes'
import { computed, onMounted } from 'vue'
import { customStyleUrl, requestUrl } from './config'
import ExerciseMedia from './ExerciseMedia.vue'
import { equipmentLabel, equipmentText, muscleLabel } from './labels'

const usedMuscles = muscleIds.filter((id) => filterExercises({ muscle: id }).length > 0)
const usedEquipment = [...new Set(exercises.flatMap((e) => e.equipment))]
const readyCount = exercises.filter((e) => e.status === 'ready').length

const words = (text: string) => text.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim()

const results = computed(() => {
  const terms = words(query.value).split(' ')
  return filterExercises({
    muscle: muscle.value || undefined,
    equipment: equipment.value || undefined,
  }).filter((e) => {
    const text = words([e.name, ...e.aliases].join(' '))
    return terms.every((term) => text.includes(term))
  })
})

const filtered = computed(() => Boolean(query.value || muscle.value || equipment.value))

function reset() {
  query.value = ''
  muscle.value = ''
  equipment.value = ''
}

onMounted(() => (document.title = 'MuscleFrames'))
</script>

<template>
  <section class="intro">
    <h1>Exercise animations for fitness apps</h1>
    <p>A free set of {{ exercises.length }} exercises with muscle data and instructions. {{ readyCount }} of {{ exercises.length }} animations are ready.</p>
    <p class="requests">
      <a :href="requestUrl">Request an exercise</a>
      <a :href="customStyleUrl">Order a custom style</a>
    </p>
  </section>

  <form class="filters" role="search" @submit.prevent>
    <label class="search">
      <span>Search</span>
      <input v-model="query" type="search" placeholder="Squat, RDL, press-up" />
    </label>
    <label>
      <span>Muscle</span>
      <select v-model="muscle">
        <option value="">All muscles</option>
        <option v-for="id in usedMuscles" :key="id" :value="id">{{ muscleLabel(id) }}</option>
      </select>
    </label>
    <label>
      <span>Equipment</span>
      <select v-model="equipment">
        <option value="">All equipment</option>
        <option value="none">{{ equipmentLabel('none') }}</option>
        <option v-for="id in usedEquipment" :key="id" :value="id">{{ equipmentLabel(id) }}</option>
      </select>
    </label>
  </form>

  <p class="count" aria-live="polite">
    {{ results.length }} {{ results.length === 1 ? 'exercise' : 'exercises' }}
    <button v-if="filtered" type="button" class="link" @click="reset">Clear filters</button>
  </p>

  <ul v-if="results.length" class="grid">
    <li v-for="exercise in results" :key="exercise.id">
      <RouterLink :to="`/exercise/${exercise.id}`" class="card">
        <ExerciseMedia :exercise="exercise" />
        <div class="card-text">
          <h2>{{ exercise.name }}</h2>
          <p class="muscles">{{ exercise.primary.map(muscleLabel).join(', ') }}</p>
          <p>{{ equipmentText(exercise) }}</p>
        </div>
      </RouterLink>
    </li>
  </ul>
  <p v-else class="empty">No exercise matches these filters.</p>
</template>
