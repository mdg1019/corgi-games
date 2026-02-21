<script setup lang="ts">
import type { RoundScores } from '@/types/cribbage'

defineProps<{
  phase: 'discard' | 'pegging' | 'score' | 'gameover'
  roundScores: RoundScores
  isPlayerDealer: boolean
}>()
</script>

<template>
  <section class="summary" v-if="phase === 'score' || phase === 'gameover'">
    <div class="summary-card">
      <h2>Round Summary</h2>
      <p>Your hand: {{ roundScores.playerHand }} points</p>
      <p>Computer hand: {{ roundScores.computerHand }} points</p>
      <p>Crib: {{ roundScores.crib }} points ({{ isPlayerDealer ? 'You' : 'Computer' }})</p>
    </div>
  </section>
</template>

<style scoped>
.summary {
  display: flex;
  justify-content: flex-end;
}

.summary-card {
  background: rgba(0, 0, 0, 0.25);
  border: 1px solid rgba(255, 255, 255, 0.18);
  border-radius: 16px;
  padding: 16px 20px;
  min-width: min(320px, 100%);
}

.summary-card h2 {
  margin: 0 0 8px;
  font-family: 'Cinzel', 'Times New Roman', serif;
}

@media (max-width: 900px) {
  .summary {
    justify-content: flex-start;
  }
}
</style>
