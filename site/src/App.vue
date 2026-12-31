<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { repoUrl } from './config'

const theme = ref('dark')
// index.html has already applied the stored theme.
onMounted(() => {
  if (document.documentElement.dataset.theme === 'light') theme.value = 'light'
})

function toggleTheme() {
  theme.value = theme.value === 'dark' ? 'light' : 'dark'
  document.documentElement.dataset.theme = theme.value
  try {
    localStorage.setItem('theme', theme.value)
  } catch {
    // Storage can be blocked; the theme then lasts until reload.
  }
}
</script>

<template>
  <header class="topbar">
    <RouterLink to="/" class="brand">
      <svg viewBox="0 0 32 32" aria-hidden="true"><path d="M4 12V4h8M20 4h8v8M28 20v8h-8M12 28H4v-8" /></svg>
      MuscleFrames
    </RouterLink>
    <nav>
      <a :href="repoUrl" class="button">GitHub</a>
      <button
        type="button" class="button icon"
        :aria-label="theme === 'dark' ? 'Use light theme' : 'Use dark theme'" @click="toggleTheme"
      >
        <svg v-if="theme === 'dark'" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4.5" /><path d="M12 2v2.5M12 19.500V22M2 12h2.500M19.5 12H22M4.9 4.900l1.8 1.800M17.3 17.300l1.8 1.800M4.9 19.100l1.8-1.800M17.3 6.700l1.8-1.8" /></svg>
        <svg v-else viewBox="0 0 24 24" aria-hidden="true"><path d="M20 14.500A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.500z" /></svg>
      </button>
    </nav>
  </header>
  <main><RouterView /></main>
  <footer>
    Code: MIT. Data and animations: <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>.
  </footer>
</template>
