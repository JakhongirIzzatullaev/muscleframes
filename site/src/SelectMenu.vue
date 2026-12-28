<script setup lang="ts" generic="T extends string">
import { computed, nextTick, ref, useId } from 'vue'

// Select-only combobox: focus stays on the button, the active option is announced through ARIA.
const props = defineProps<{ label: string; options: { value: T; label: string }[] }>()
const model = defineModel<T>({ required: true })

const id = useId()

const open = ref(false)
const active = ref(0)
const selected = computed(() => Math.max(0, props.options.findIndex((o) => o.value === model.value)))

let typed = ''
let typedAt = 0

async function moveTo(index: number) {
  active.value = Math.min(Math.max(index, 0), props.options.length - 1)
  await nextTick()
  document.getElementById(`${id}-${active.value}`)?.scrollIntoView({ block: 'nearest' })
}

function show(index = selected.value) {
  open.value = true
  moveTo(index)
}

function choose(index: number) {
  model.value = props.options[index]!.value
  open.value = false
}

function typeahead(key: string) {
  const now = Date.now()
  typed = now - typedAt > 700 ? key : typed + key
  typedAt = now
  // Repeating one letter steps through the options that start with it.
  const repeated = [...typed].every((c) => c === typed[0])
  const text = repeated ? typed[0]! : typed
  const from = (open.value ? active.value : selected.value) + (repeated ? 1 : 0)
  const count = props.options.length
  for (let i = 0; i < count; i++) {
    const index = (from + i) % count
    if (props.options[index]!.label.toLowerCase().startsWith(text)) return show(index)
  }
}

function onKeydown(event: KeyboardEvent) {
  const { key } = event
  if (event.ctrlKey || event.metaKey) return
  if (key.length === 1 && key !== ' ') {
    typeahead(key.toLowerCase())
  } else if (!open.value) {
    if (!['ArrowDown', 'ArrowUp', 'Enter', ' ', 'Home', 'End'].includes(key)) return
    show(key === 'Home' ? 0 : key === 'End' ? props.options.length - 1 : undefined)
  } else if (key === 'ArrowDown') moveTo(active.value + 1)
  else if (key === 'ArrowUp') moveTo(active.value - 1)
  else if (key === 'Home') moveTo(0)
  else if (key === 'End') moveTo(props.options.length - 1)
  else if (key === 'Enter' || key === ' ') choose(active.value)
  else if (key === 'Escape') open.value = false
  else if (key === 'Tab') return choose(active.value)
  else return
  event.preventDefault()
}
</script>

<template>
  <div class="select">
    <span :id="`${id}-label`" class="field-label">{{ label }}</span>
    <button
      type="button" role="combobox" aria-haspopup="listbox"
      :aria-expanded="open" :aria-controls="`${id}-list`"
      :aria-labelledby="`${id}-label ${id}-value`"
      :aria-activedescendant="open ? `${id}-${active}` : undefined"
      @click="open ? (open = false) : show()" @keydown="onKeydown" @blur="open = false"
    >
      <span :id="`${id}-value`">{{ options[selected]?.label }}</span>
      <svg viewBox="0 0 12 8" aria-hidden="true"><path d="M1 1.5l5 5 5-5" /></svg>
    </button>
    <!-- mousedown.prevent keeps focus on the button, so a click does not close the list first. -->
    <ul v-show="open" :id="`${id}-list`" role="listbox" :aria-labelledby="`${id}-label`" @mousedown.prevent>
      <li
        v-for="(option, index) in options" :id="`${id}-${index}`" :key="option.value"
        role="option" :aria-selected="index === selected" :class="{ active: index === active }"
        @mousemove="active = index" @click="choose(index)"
      >{{ option.label }}</li>
    </ul>
  </div>
</template>
