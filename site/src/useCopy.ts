import { ref } from 'vue'

/** Copies text and reports the result for two seconds. */
export function useCopy() {
  const state = ref<'idle' | 'copied' | 'failed'>('idle')
  let timer: ReturnType<typeof setTimeout> | undefined

  async function copy(text: string) {
    try {
      await navigator.clipboard.writeText(text)
      state.value = 'copied'
    } catch {
      state.value = 'failed'
    }
    clearTimeout(timer)
    timer = setTimeout(() => (state.value = 'idle'), 2000)
  }

  const label = (idle: string) => ({ idle, copied: 'Copied', failed: 'Copy failed' })[state.value]
  return { state, copy, label }
}
