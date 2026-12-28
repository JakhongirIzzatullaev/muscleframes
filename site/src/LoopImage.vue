<script setup lang="ts">
import { mediaUrl, type Exercise } from 'muscleframes'
import { computed, ref, watch } from 'vue'
import { mediaBase } from './config'

// Animated WebP instead of MP4: it keeps a transparent background, so any page color works.
const props = defineProps<{ exercise: Exercise; playing: boolean; alt?: string }>()
const loaded = ref(false)
const poster = computed(() => mediaUrl(props.exercise.id, 'poster', { mediaBase }) ?? undefined)
const animation = computed(() => mediaUrl(props.exercise.id, 'webp', { mediaBase }) ?? undefined)

watch(() => props.playing, () => (loaded.value = false))
</script>

<template>
  <div class="loop">
    <img :src="poster" :alt="alt ?? ''" :class="{ hidden: playing && loaded }" width="720" height="720" loading="lazy" />
    <img v-if="playing" :src="animation" alt="" class="moving" width="720" height="720" @load="loaded = true" />
  </div>
</template>
