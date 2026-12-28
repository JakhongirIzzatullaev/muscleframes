<script setup lang="ts">
import { getExercise } from 'muscleframes'
import { computed, ref, watch } from 'vue'
import { isCustomBase, quickStartUrl } from './config'
import ExerciseMedia from './ExerciseMedia.vue'
import { equipmentText, muscleLabel } from './labels'
import { snippetsFor } from './snippets'

const props = defineProps<{ id: string }>()
const exercise = computed(() => getExercise(props.id))
const snippets = computed(() => (exercise.value ? snippetsFor(exercise.value) : []))
const selected = ref(0)
const copyState = ref<'idle' | 'copied' | 'failed'>('idle')
const copyText = { idle: 'Copy code', copied: 'Copied', failed: 'Copy failed' }
let timer: ReturnType<typeof setTimeout> | undefined

async function copy() {
  try {
    await navigator.clipboard.writeText(snippets.value[selected.value]!.code)
    copyState.value = 'copied'
  } catch {
    copyState.value = 'failed'
  }
  clearTimeout(timer)
  timer = setTimeout(() => (copyState.value = 'idle'), 2000)
}

watch(selected, () => (copyState.value = 'idle'))
watch(exercise, (e) => (document.title = `${e?.name ?? 'Not found'} | MuscleFrames`), { immediate: true })
</script>

<template>
  <RouterLink to="/" class="back">All exercises</RouterLink>

  <article v-if="exercise" class="detail">
    <ExerciseMedia :exercise="exercise" animated />

    <div class="info">
      <h1>{{ exercise.name }}</h1>
      <p v-if="exercise.aliases.length" class="aliases">Also called {{ exercise.aliases.join(', ') }}</p>
      <dl>
        <dt>Primary</dt>
        <dd class="muscles">{{ exercise.primary.map(muscleLabel).join(', ') }}</dd>
        <template v-if="exercise.secondary.length">
          <dt>Secondary</dt>
          <dd>{{ exercise.secondary.map(muscleLabel).join(', ') }}</dd>
        </template>
        <dt>Equipment</dt>
        <dd>{{ equipmentText(exercise) }}</dd>
        <dt>ID</dt>
        <dd><code>{{ exercise.id }}</code></dd>
      </dl>
      <h2>Instructions</h2>
      <ol><li v-for="step in exercise.instructions" :key="step">{{ step }}</li></ol>
      <h2>Tips</h2>
      <ul><li v-for="tip in exercise.tips" :key="tip">{{ tip }}</li></ul>
    </div>

    <section class="code">
      <h2>Use it in your app</h2>
      <p v-if="exercise.status === 'planned'" class="note">This animation is not published yet. The code will work once it is ready.</p>
      <p v-if="!isCustomBase" class="note">
        This code loads the clip from jsDelivr, which is fine for a test or a demo. For production,
        <a :href="quickStartUrl">download the files</a> and put them in your app or on your own hosting.
      </p>
      <div class="code-bar">
        <div class="tabs" role="group" aria-label="Platform">
          <button
            v-for="(snippet, index) in snippets" :key="snippet.name"
            type="button" :aria-pressed="selected === index" @click="selected = index"
          >{{ snippet.name }}</button>
        </div>
        <button type="button" class="button primary" aria-live="polite" @click="copy">{{ copyText[copyState] }}</button>
      </div>
      <pre tabindex="0"><code>{{ snippets[selected]?.code }}</code></pre>
    </section>
  </article>
  <p v-else class="empty">There is no exercise with the ID "{{ id }}".</p>
</template>
