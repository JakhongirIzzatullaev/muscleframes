<script setup lang="ts">
import { ATTRIBUTION, getExercise, mediaUrl } from 'muscleframes'
import { computed, ref, watch } from 'vue'
import { mediaBase } from './config'
import ExerciseMedia from './ExerciseMedia.vue'
import { equipmentText, muscleLabel } from './labels'
import { snippetsFor } from '../../scripts/snippets.mjs'
import { useCopy } from './useCopy'

const props = defineProps<{ id: string }>()
const exercise = computed(() => getExercise(props.id))
const snippets = computed(() => (exercise.value ? snippetsFor(exercise.value) : []))
const selected = ref(0)
const { state: codeState, copy: copyCode, label: codeLabel } = useCopy()
const { copy: copyCredit, label: creditLabel } = useCopy()

const downloads = computed(() =>
  (['mp4', 'webp', 'poster'] as const).flatMap((format) => {
    const url = mediaUrl(props.id, format, { mediaBase })
    return url ? [{ url, label: { mp4: 'MP4', webp: 'WebP', poster: 'Poster' }[format] }] : []
  }),
)

/** Splits a sentence at `backticks`; every second part is code. */
const parts = (text: string) => text.split('`')

watch(selected, () => (codeState.value = 'idle'))
watch(exercise, (e) => (document.title = `${e?.name ?? 'Not found'} | MuscleFrames`), { immediate: true })
</script>

<template>
  <RouterLink to="/" class="back">All exercises</RouterLink>

  <article v-if="exercise" class="detail">
    <div>
      <ExerciseMedia :exercise="exercise" />
      <template v-if="downloads.length">
        <div class="actions">
          <a
            v-for="(file, index) in downloads" :key="file.url" :href="file.url" download
            class="button" :class="{ primary: index === 0 }"
          >{{ index === 0 ? 'Download MP4' : file.label }}</a>
        </div>
        <p class="license">
          <span><a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>: free for commercial use with credit.</span>
          <button type="button" class="link" aria-live="polite" @click="copyCredit(ATTRIBUTION)">{{ creditLabel('Copy credit line') }}</button>
        </p>
      </template>
    </div>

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
      <p v-if="exercise.status === 'planned'" class="note">This animation is coming soon. The code will work once it is published.</p>
      <div class="code-bar">
        <div class="tabs" role="group" aria-label="Platform">
          <button
            v-for="(snippet, index) in snippets" :key="snippet.name"
            type="button" :aria-pressed="selected === index" @click="selected = index"
          >{{ snippet.name }}</button>
        </div>
        <button type="button" class="button primary copy" aria-live="polite" @click="copyCode(snippets[selected]!.code)">{{ codeLabel('Copy code') }}</button>
      </div>
      <p class="note setup">
        <template v-for="(part, index) in parts(snippets[selected]!.setup)" :key="index">
          <code v-if="index % 2">{{ part }}</code><template v-else>{{ part }}</template>
        </template>
      </p>
      <pre tabindex="0"><code>{{ snippets[selected]?.code }}</code></pre>
    </section>
  </article>
  <p v-else class="empty">There is no exercise with the ID "{{ id }}".</p>
</template>
