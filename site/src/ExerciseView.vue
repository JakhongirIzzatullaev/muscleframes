<script setup lang="ts">
import { ATTRIBUTION, getExercise, mediaUrl } from 'muscleframes'
import { computed, ref, watch } from 'vue'
import { isCustomBase, mediaBase, quickStartUrl } from './config'
import ExerciseMedia from './ExerciseMedia.vue'
import { equipmentText, muscleLabel } from './labels'
import { snippetsFor } from './snippets'
import { useCopy } from './useCopy'

const props = defineProps<{ id: string }>()
const exercise = computed(() => getExercise(props.id))
const snippets = computed(() => (exercise.value ? snippetsFor(exercise.value) : []))
const selected = ref(0)
const { state: codeState, copy: copyCode, label: codeLabel } = useCopy()
const { copy: copyCredit, label: creditLabel } = useCopy()

const downloads = computed(() =>
  (['mp4', 'webp'] as const).flatMap((format) => {
    const url = mediaUrl(props.id, format, { mediaBase })
    return url ? [{ url, name: `${props.id}.${format}`, label: `Download ${format === 'mp4' ? 'MP4' : 'WebP'}` }] : []
  }),
)

// Browsers ignore the download attribute for files from another site, so fetch the file first.
async function download(url: string, name: string) {
  try {
    const response = await fetch(url)
    if (!response.ok) throw new Error(String(response.status))
    const link = document.createElement('a')
    link.href = URL.createObjectURL(await response.blob())
    link.download = name
    link.click()
    setTimeout(() => URL.revokeObjectURL(link.href), 10_000)
  } catch {
    window.location.assign(url)
  }
}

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
            v-for="file in downloads" :key="file.name" :href="file.url" :download="file.name"
            class="button primary" @click.prevent="download(file.url, file.name)"
          >{{ file.label }}</a>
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
        <button type="button" class="button primary copy" aria-live="polite" @click="copyCode(snippets[selected]!.code)">{{ codeLabel('Copy code') }}</button>
      </div>
      <pre tabindex="0"><code>{{ snippets[selected]?.code }}</code></pre>
    </section>
  </article>
  <p v-else class="empty">There is no exercise with the ID "{{ id }}".</p>
</template>
