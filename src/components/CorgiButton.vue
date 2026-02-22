<script setup lang="ts">
const props = withDefaults(
  defineProps<{
    type?: 'button' | 'submit' | 'reset'
    disabled?: boolean
  }>(),
  {
    type: 'button',
    disabled: false,
  },
)

const emit = defineEmits<{ (e: 'click', event: MouseEvent): void }>()

const onClick = (event: MouseEvent) => {
  if (props.disabled) return
  emit('click', event)
}
</script>

<template>
  <button class="corgi-button" :type="props.type" :disabled="props.disabled" @click="onClick">
    <slot />
  </button>
</template>

<style scoped>
.corgi-button {
  background: var(--accent-gold);
  border: none;
  color: var(--accent-ink);
  font-size: 13.33px;
  font-weight: 600;
  padding: 10px 18px;
  border-radius: 999px;
  cursor: pointer;
  box-shadow: 0 6px 12px var(--shadow-soft);
}

.corgi-button:hover {
  background: var(--accent-gold-bright);
}

.corgi-button:focus-visible {
  outline: 2px solid var(--accent-gold);
  outline-offset: 2px;
}

.corgi-button:disabled {
  opacity: 0.5;
  cursor: not-allowed;
  box-shadow: none;
}
</style>
