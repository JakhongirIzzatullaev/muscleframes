<script setup lang="ts">
import type { Exercise } from 'muscleframes'
import { ref, watch } from 'vue'
import LoopImage from './LoopImage.vue'
import { reducedMotion } from './media-query'

defineProps<{ exercise: Exercise }>()

const backgrounds = ['Dark', 'Light', 'Color'] as const
const background = ref<(typeof backgrounds)[number]>('Dark')
const playing = ref(!reducedMotion.value)
watch(reducedMotion, (reduced) => (playing.value = !reduced))
</script>

<template>
  <div class="hero-clip">
    <LoopImage :exercise="exercise" :playing="playing" :alt="exercise.name" :class="`on-${background.toLowerCase()}`" />
    <div class="hero-bar">
      <div class="segments" role="group" aria-label="Clip background">
        <button
          v-for="name in backgrounds" :key="name" type="button"
          :aria-pressed="background === name" @click="background = name"
        ><span class="swatch" :class="`on-${name.toLowerCase()}`" />{{ name }}</button>
      </div>
      <button type="button" class="button" @click="playing = !playing">{{ playing ? 'Pause' : 'Play' }}</button>
    </div>
    <RouterLink :to="`/exercise/${exercise.id}`" class="hero-name">{{ exercise.name }}</RouterLink>
  </div>
</template>
