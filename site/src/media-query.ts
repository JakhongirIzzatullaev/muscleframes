import { ref } from 'vue'

function matches(query: string) {
  const list = window.matchMedia(query)
  const value = ref(list.matches)
  list.addEventListener('change', () => (value.value = list.matches))
  return value
}

export const reducedMotion = matches('(prefers-reduced-motion: reduce)')
export const canHover = matches('(hover: hover)')
