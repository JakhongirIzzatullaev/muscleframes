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
import { customStyleUrl, npmPublished, repoUrl, requestSoonerUrl, requestUrl } from './config'
import ExerciseCard from './ExerciseCard.vue'
import { equipmentLabel, equipmentText, muscleLabel } from './labels'
import LoopVideo from './LoopVideo.vue'
import { reducedMotion } from './media-query'
import SelectMenu from './SelectMenu.vue'
import { useCopy } from './useCopy'

const INSTALL = 'npm install muscleframes'
const { copy, label: copyLabel } = useCopy()

const muscleOptions = [
  { value: '' as const, label: 'All muscles' },
  ...muscleIds.filter((id) => filterExercises({ muscle: id }).length > 0).map((id) => ({ value: id, label: muscleLabel(id) })),
]
const equipmentOptions = [
  { value: '' as const, label: 'All equipment' },
  { value: 'none' as const, label: equipmentLabel('none') },
  ...[...new Set(exercises.flatMap((e) => e.equipment))].map((id) => ({ value: id, label: equipmentLabel(id) })),
]

const allReady = exercises.filter((e) => e.status === 'ready')
const featured = allReady.find((e) => e.id === 'barbell-back-squat') ?? allReady[0]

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
const ready = computed(() => results.value.filter((e) => e.status === 'ready'))
const planned = computed(() => results.value.filter((e) => e.status !== 'ready'))
const filtered = computed(() => Boolean(query.value || muscle.value || equipment.value))

function reset() {
  query.value = ''
  muscle.value = ''
  equipment.value = ''
}

onMounted(() => (document.title = 'MuscleFrames'))
</script>

<template>
  <section class="hero" :class="{ 'with-clip': featured }">
    <div>
      <h1>Exercise animations for fitness apps</h1>
      <p>
        Looping clips with highlighted muscles, plus instructions and data as JSON.
        {{ allReady.length }} of {{ exercises.length }} animations are ready. Free for commercial apps with credit.
      </p>
      <div class="actions">
        <a :href="repoUrl" class="button primary">Get it on GitHub</a>
        <button v-if="npmPublished" type="button" class="button install" @click="copy(INSTALL)">
          <code>{{ INSTALL }}</code> <span aria-live="polite">{{ copyLabel('Copy') }}</span>
        </button>
      </div>
    </div>
    <RouterLink v-if="featured" :to="`/exercise/${featured.id}`" class="hero-clip">
      <LoopVideo :exercise="featured" :playing="!reducedMotion" />
      <span>{{ featured.name }}</span>
    </RouterLink>
  </section>

  <form class="filters" role="search" @submit.prevent>
    <label class="search">
      <span class="field-label">Search</span>
      <input v-model="query" type="search" placeholder="Squat, RDL, press-up" />
    </label>
    <SelectMenu v-model="muscle" label="Muscle" :options="muscleOptions" />
    <SelectMenu v-model="equipment" label="Equipment" :options="equipmentOptions" />
  </form>

  <p class="count" aria-live="polite">
    {{ results.length }} {{ results.length === 1 ? 'exercise' : 'exercises' }}
    <button v-if="filtered" type="button" class="link" @click="reset">Clear filters</button>
  </p>

  <section v-if="ready.length" aria-labelledby="ready-title">
    <h2 id="ready-title">Ready to use</h2>
    <ul class="grid">
      <li v-for="exercise in ready" :key="exercise.id"><ExerciseCard :exercise="exercise" /></li>
    </ul>
  </section>

  <section v-if="planned.length" class="next" aria-labelledby="next-title">
    <h2 id="next-title">Coming next</h2>
    <p>The data is already there, the animation is coming soon. Missing one? <a :href="requestUrl">Request an exercise</a>.</p>
    <ul>
      <li v-for="exercise in planned" :key="exercise.id">
        <div>
          <RouterLink :to="`/exercise/${exercise.id}`">{{ exercise.name }}</RouterLink>
          <span>{{ exercise.primary.map(muscleLabel).join(', ') }}</span>
        </div>
        <a
          :href="requestSoonerUrl(exercise.name, equipmentText(exercise))"
          :aria-label="`Request ${exercise.name} sooner`" class="sooner"
        >Request sooner</a>
      </li>
    </ul>
  </section>

  <p v-if="!results.length" class="empty">
    No exercise matches these filters. <a :href="requestUrl">Request an exercise</a>
  </p>

  <section class="custom" aria-labelledby="custom-title">
    <h2 id="custom-title">Need exercise animations in the colors and character of your own app?</h2>
    <a :href="customStyleUrl" class="button primary">Order a custom style</a>
  </section>
</template>
