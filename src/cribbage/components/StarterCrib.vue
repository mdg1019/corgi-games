<script setup lang="ts">
import type { Card } from '@/cribbage/types/cribbage'

defineProps<{
  starter: Card | null
  crib: Card[]
  phase: 'discard' | 'pegging' | 'score' | 'gameover'
  cardImage: (card: Card) => string
  cardLabel: (card: Card) => string
  backImage: string
  isPlayerDealer: boolean
}>()
</script>

<template>
  <div class="stack">
    <div>
      <p class="section-title">Starter</p>
      <div class="starter">
        <img v-if="starter" :src="cardImage(starter)" :alt="cardLabel(starter)" />
        <div v-else class="card placeholder">?</div>
      </div>
    </div>
    <div>
      <p class="section-title">Crib</p>
      <div class="crib">
        <img
          v-if="phase === 'score' || phase === 'gameover'"
          v-for="card in crib"
          :key="card.id"
          :src="cardImage(card)"
          :alt="cardLabel(card)"
        />
        <img v-else v-for="n in 4" :key="n" :src="backImage" alt="" />
      </div>
      <p class="crib-owner">Dealer: {{ isPlayerDealer ? 'You' : 'Computer' }}</p>
    </div>
  </div>
</template>

<style scoped>
.stack {
  display: flex;
  gap: 24px;
  justify-content: space-between;
  flex-wrap: nowrap;
  align-items: flex-start;
}

.section-title {
  text-transform: uppercase;
  letter-spacing: 0.2em;
  font-size: 0.75rem;
  color: var(--accent-gold);
  margin: 0 0 8px;
}

.starter,
.crib {
  display: flex;
  align-items: center;
  gap: 8px;
}

.card.placeholder {
  width: clamp(62px, 6.6vw, 99px);
  aspect-ratio: 2.5 / 3.5;
  border-radius: 8px;
  box-shadow: 0 8px 18px var(--shadow-medium);
  display: flex;
  align-items: center;
  justify-content: center;
  border: 1px dashed var(--glass-border-heavy);
  color: var(--text-cream-muted);
  background: var(--panel-tint-strong);
}

.starter img {
  width: clamp(62px, 6.6vw, 99px);
  aspect-ratio: 2.5 / 3.5;
  border-radius: 8px;
  box-shadow: 0 8px 18px var(--shadow-medium);
  display: block;
}

.crib img {
  width: clamp(62px, 6.6vw, 99px);
  aspect-ratio: 2.5 / 3.5;
  border-radius: 8px;
  box-shadow: 0 8px 18px var(--shadow-medium);
  display: block;
}

.crib-owner {
  margin: 8px 0 0;
  font-size: 0.85rem;
  color: var(--text-cream);
}

@media (max-width: 900px) {
  .stack {
    justify-content: flex-start;
    flex-wrap: wrap;
  }
}
</style>
