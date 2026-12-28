<script setup lang="ts">
import { mediaUrl, type Exercise } from 'muscleframes'
import { computed } from 'vue'
import { mediaBase } from './config'

const props = defineProps<{ exercise: Exercise; animated?: boolean }>()
const video = computed(() => mediaUrl(props.exercise.id, 'mp4', { mediaBase }))
const poster = computed(() => mediaUrl(props.exercise.id, 'poster', { mediaBase }))
</script>

<template>
  <div class="media">
    <video
      v-if="animated && video"
      :src="video" :poster="poster ?? undefined" :aria-label="exercise.name"
      width="720" height="720" autoplay loop muted playsinline
    />
    <img v-else-if="poster" :src="poster" alt="" width="720" height="720" loading="lazy" />
    <div v-else class="planned">
      <svg viewBox="0 0 100 100" aria-hidden="true"><path d="M2 16V2h14M84 2h14v14M98 84v14H84M16 98H2V84" /></svg>
      <span>Coming soon</span>
    </div>
  </div>
</template>
