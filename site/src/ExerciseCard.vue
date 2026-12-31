<script setup lang="ts">
import type { Exercise } from 'muscleframes'
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { exercisePath } from '../../scripts/pages.mjs'
import ComingSoon from './ComingSoon.vue'
import { equipmentText, muscleLabel } from './labels'
import LoopVideo from './LoopVideo.vue'
import { canHover, reducedMotion } from './media-query'

defineProps<{ exercise: Exercise }>()

const card = ref<HTMLElement>()
const pointed = ref(false)
const focused = ref(false)
const onScreen = ref(false)
const playing = computed(
  () => !reducedMotion.value && (canHover.value ? pointed.value || focused.value : onScreen.value),
)

let observer: IntersectionObserver | undefined
onMounted(() => {
  observer = new IntersectionObserver(([entry]) => (onScreen.value = entry!.isIntersecting), { threshold: 0.6 })
  observer.observe(card.value!)
})
onBeforeUnmount(() => observer?.disconnect())
</script>

<template>
  <div
    ref="card" class="card"
    @mouseenter="pointed = true" @mouseleave="pointed = false"
    @focusin="focused = true" @focusout="focused = false"
  >
    <RouterLink :to="exercisePath(exercise.id)">
      <LoopVideo v-if="exercise.status === 'ready'" :exercise="exercise" :playing="playing" />
      <div v-else class="loop"><ComingSoon /></div>
      <div class="card-text">
        <h2>{{ exercise.name }}</h2>
        <p class="muscles">{{ exercise.primary.map(muscleLabel).join(', ') }}</p>
        <p>{{ equipmentText(exercise) }}</p>
      </div>
    </RouterLink>
  </div>
</template>
