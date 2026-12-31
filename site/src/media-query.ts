import { ref } from 'vue'

const started: (() => void)[] = []

function matches(query: string) {
  // Starts as false, like in the prerendered pages, so the first render in the browser is the same.
  const value = ref(false)
  started.push(() => {
    const list = window.matchMedia(query)
    value.value = list.matches
    list.addEventListener('change', () => (value.value = list.matches))
  })
  return value
}

export const reducedMotion = matches('(prefers-reduced-motion: reduce)')
export const canHover = matches('(hover: hover)')

/** Call once after the app is mounted. */
export const watchMediaQueries = () => started.forEach((start) => start())
