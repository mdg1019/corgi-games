<script setup lang="ts">
import type { RoundScores } from '@/cribbage/types/cribbage'

defineProps<{
  phase: 'discard' | 'pegging' | 'score' | 'gameover'
  roundScores: RoundScores
  isPlayerDealer: boolean
}>()
</script>

<template>
  <section class="summary" :class="{ 'is-hidden': phase !== 'score' && phase !== 'gameover' }">
    <div v-if="phase === 'score' || phase === 'gameover'" class="summary-card">
      <h2>Round Summary</h2>
      <p>Your hand: {{ roundScores.playerHand }} points</p>
      <p>Computer hand: {{ roundScores.computerHand }} points</p>
      <p>Crib: {{ roundScores.crib }} points ({{ isPlayerDealer ? 'You' : 'Computer' }})</p>
    </div>
    <div v-else class="summary-card summary-placeholder" aria-hidden="true"></div>
  </section>
</template>

<style scoped>
.summary {
  display: flex;
  justify-content: flex-end;
}

.summary.is-hidden {
  justify-content: flex-start;
}

.summary-card {
  background: var(--panel-tint-heavy);
  border: 1px solid var(--glass-border);
  border-radius: 16px;
  padding: 16px 20px;
  width: 100%;
}

.summary-placeholder {
  visibility: hidden;
}

.summary-card h2 {
  margin: 0 0 8px;
  text-transform: uppercase;
  letter-spacing: 0.2em;
  font-size: 0.75rem;
  color: var(--accent-gold);
}

.summary-card p {
  font-size: 0.85rem;
  color: var(--text-cream);
  margin: 0 0 6px;
}

.summary-card p:last-child {
  margin-bottom: 0;
}

@media (max-width: 900px) {
  .summary {
    justify-content: flex-start;
  }
}
</style>
