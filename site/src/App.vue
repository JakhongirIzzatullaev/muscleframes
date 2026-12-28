<script setup lang="ts">
import { ref } from 'vue'

const theme = ref(document.documentElement.dataset.theme === 'light' ? 'light' : 'dark')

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
    <button type="button" class="button" @click="toggleTheme">
      {{ theme === 'dark' ? 'Light theme' : 'Dark theme' }}
    </button>
  </header>
  <main><RouterView /></main>
  <footer>
    Code: MIT. Data and animations: <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>.
  </footer>
</template>
