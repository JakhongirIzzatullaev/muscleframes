<script setup lang="ts">
import { mediaUrl, type Exercise } from 'muscleframes'
import { computed, onMounted, ref, watch } from 'vue'
import { mediaBase } from './config'

const props = defineProps<{ exercise: Exercise; playing: boolean }>()
const video = ref<HTMLVideoElement>()
const src = computed(() => mediaUrl(props.exercise.id, 'mp4', { mediaBase }) ?? undefined)
const poster = computed(() => mediaUrl(props.exercise.id, 'poster', { mediaBase }) ?? undefined)

function update() {
  const element = video.value
  if (!element) return
  // play() is rejected when the browser blocks autoplay; the poster then stays visible.
  if (props.playing) element.play().catch(() => {})
  else element.pause()
}
onMounted(update)
watch(() => props.playing, update)
</script>

<template>
  <div class="loop">
    <!-- The video covers the poster image, so the browser can load posters lazily. -->
    <img :src="poster" alt="" width="720" height="720" loading="lazy" />
    <video ref="video" :src="src" preload="none" width="720" height="720" loop muted playsinline aria-hidden="true" />
  </div>
</template>
