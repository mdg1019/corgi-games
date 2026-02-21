<script setup lang="ts">
import type { Player } from '@/cribbage/types/cribbage'

defineProps<{
  phase: 'discard' | 'pegging' | 'score' | 'gameover'
  selectedDiscardsCount: number
  currentTurn: Player
  playablePlayerCardsCount: number
}>()

defineEmits<{
  (e: 'confirm-discard'): void
  (e: 'player-go'): void
  (e: 'next-round'): void
}>()
</script>

<template>
  <section class="actions">
    <button
      v-if="phase === 'discard'"
      type="button"
      class="primary"
      :disabled="selectedDiscardsCount !== 2"
      @click="$emit('confirm-discard')"
    >
      Send to Crib
    </button>
    <button
      v-if="phase === 'pegging' && currentTurn === 'player'"
      type="button"
      class="secondary"
      :disabled="playablePlayerCardsCount > 0"
      @click="$emit('player-go')"
    >
      Go
    </button>
    <button v-if="phase === 'score'" type="button" class="primary" @click="$emit('next-round')">
      Next Deal
    </button>
    <button
      v-if="phase === 'gameover'"
      type="button"
      class="primary"
      @click="$emit('next-round')"
    >
      New Game
    </button>
  </section>
</template>

<style scoped>
.actions {
  display: flex;
  gap: 12px;
  flex-wrap: wrap;
  align-self: flex-start;
}

button.primary,
button.secondary {
  border: none;
  border-radius: 999px;
  padding: 8px 16px;
  font-size: 0.85rem;
  cursor: pointer;
  font-weight: 600;
}

button.primary {
  background: linear-gradient(120deg, var(--accent-gold), var(--accent-gold-strong));
  color: var(--accent-ink);
}

button.primary:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

button.secondary {
  background: var(--glass-border);
  color: var(--text-cream);
  border: 1px solid var(--glass-border-bright);
}
</style>
