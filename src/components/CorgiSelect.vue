<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref, watch } from 'vue'

type OptionValue = string | number

type SelectOption = {
  label: string
  value: OptionValue
}

const props = withDefaults(
  defineProps<{
    modelValue: OptionValue
    options: SelectOption[]
    disabled?: boolean
    ariaLabel?: string
  }>(),
  {
    disabled: false,
    ariaLabel: 'Select option',
  },
)

const emit = defineEmits<{ (e: 'update:modelValue', value: OptionValue): void }>()

const isOpen = ref(false)
const highlightIndex = ref(0)
const rootRef = ref<HTMLElement | null>(null)

const selectedOption = computed(
  () => props.options.find((option) => option.value === props.modelValue) ?? props.options[0],
)

watch(
  () => props.modelValue,
  () => {
    const index = props.options.findIndex((option) => option.value === props.modelValue)
    if (index >= 0) highlightIndex.value = index
  },
  { immediate: true },
)

const toggleOpen = () => {
  if (props.disabled) return
  isOpen.value = !isOpen.value
}

const close = () => {
  isOpen.value = false
}

const selectOption = (option: SelectOption, index: number) => {
  emit('update:modelValue', option.value)
  highlightIndex.value = index
  close()
}

const handleKeydown = (event: KeyboardEvent) => {
  if (props.disabled) return

  if (event.key === 'ArrowDown') {
    event.preventDefault()
    if (!isOpen.value) isOpen.value = true
    highlightIndex.value = (highlightIndex.value + 1) % props.options.length
  } else if (event.key === 'ArrowUp') {
    event.preventDefault()
    if (!isOpen.value) isOpen.value = true
    highlightIndex.value =
      (highlightIndex.value - 1 + props.options.length) % props.options.length
  } else if (event.key === 'Enter' || event.key === ' ') {
    event.preventDefault()
    if (!isOpen.value) {
      isOpen.value = true
      return
    }
    const option = props.options[highlightIndex.value]
    if (option) selectOption(option, highlightIndex.value)
  } else if (event.key === 'Escape') {
    close()
  }
}

onMounted(() => {
  const onDocClick = (event: MouseEvent) => {
    if (!rootRef.value) return
    if (!rootRef.value.contains(event.target as Node)) close()
  }
  document.addEventListener('mousedown', onDocClick)
  onUnmounted(() => {
    document.removeEventListener('mousedown', onDocClick)
  })
})
</script>

<template>
  <div class="corgi-select" :class="{ open: isOpen, disabled: props.disabled }" ref="rootRef">
    <button
      class="corgi-select-trigger"
      type="button"
      :disabled="props.disabled"
      :aria-label="props.ariaLabel"
      :aria-expanded="isOpen"
      aria-haspopup="listbox"
      @click="toggleOpen"
      @keydown="handleKeydown"
    >
      <span class="corgi-select-label">{{ selectedOption?.label }}</span>
      <span class="corgi-select-arrow" aria-hidden="true"></span>
    </button>
    <ul v-if="isOpen" class="corgi-select-list" role="listbox" :aria-label="props.ariaLabel">
      <li
        v-for="(option, index) in props.options"
        :key="option.value"
        class="corgi-select-option"
        :class="{ selected: option.value === props.modelValue, highlighted: index === highlightIndex }"
        role="option"
        :aria-selected="option.value === props.modelValue"
        @click="selectOption(option, index)"
        @mouseenter="highlightIndex = index"
      >
        {{ option.label }}
      </li>
    </ul>
  </div>
</template>

<style scoped>
.corgi-select {
  position: relative;
  display: inline-flex;
}

.corgi-select-trigger {
  background: var(--accent-gold);
  color: var(--accent-ink);
  border: none;
  border-radius: 999px;
  padding: 10px 18px;
  font-weight: 700;
  font-size: 13.33px;
  cursor: pointer;
  box-shadow: 0 6px 12px var(--shadow-soft);
  display: inline-flex;
  align-items: center;
  gap: 8px;
}

.corgi-select-trigger:hover {
  background: var(--accent-gold-bright);
}

.corgi-select-trigger:focus-visible {
  outline: 2px solid var(--accent-gold);
  outline-offset: 2px;
}

.corgi-select.disabled .corgi-select-trigger {
  opacity: 0.5;
  cursor: not-allowed;
  box-shadow: none;
}

.corgi-select-label {
  white-space: nowrap;
}

.corgi-select-arrow {
  width: 12px;
  height: 8px;
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='8' viewBox='0 0 12 8'%3E%3Cpath d='M1 1.5L6 6.5L11 1.5' stroke='%232f2411' stroke-width='2' fill='none' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E");
  background-repeat: no-repeat;
  background-position: center;
  background-size: 12px 8px;
  flex-shrink: 0;
}

.corgi-select-list {
  position: absolute;
  top: calc(100% + 8px);
  left: 0;
  min-width: 100%;
  background: var(--accent-gold);
  border: 1px solid var(--accent-gold-70);
  border-radius: 14px;
  padding: 8px;
  margin: 0;
  list-style: none;
  box-shadow: 0 12px 24px var(--shadow-soft);
  z-index: 20;
}

.corgi-select-option {
  padding: 8px 12px;
  border-radius: 10px;
  color: var(--accent-ink);
  cursor: pointer;
  font-weight: 600;
  font-size: 13.33px;
}

.corgi-select-option.highlighted,
.corgi-select-option:hover {
  background: var(--accent-gold-70);
  color: var(--accent-ink);
  box-shadow: inset 0 0 0 1px var(--accent-ink);
}

.corgi-select-option.selected {
  background: var(--accent-gold-70);
  color: var(--accent-ink);
}
</style>
