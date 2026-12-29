<script setup lang="ts">
import { mediaUrl, type Exercise } from 'muscleframes'
import { computed } from 'vue'
import ComingSoon from './ComingSoon.vue'
import { mediaBase } from './config'
import { reducedMotion } from './media-query'

const props = defineProps<{ exercise: Exercise }>()
const video = computed(() => mediaUrl(props.exercise.id, 'mp4', { mediaBase }))
const poster = computed(() => mediaUrl(props.exercise.id, 'poster', { mediaBase }))
</script>

<template>
  <div class="media">
    <video
      v-if="video" :key="`${video} ${reducedMotion}`"
      :src="video" :poster="poster ?? undefined" :aria-label="exercise.name"
      width="720" height="720" :autoplay="!reducedMotion" :controls="reducedMotion" loop muted playsinline
    />
    <ComingSoon v-else />
  </div>
</template>
