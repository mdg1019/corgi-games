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
}

.section-title {
  text-transform: uppercase;
  letter-spacing: 0.2em;
  font-size: 0.75rem;
  color: #f7d37a;
  margin: 0 0 8px;
}

.starter,
.crib {
  display: flex;
  align-items: center;
  gap: 8px;
}

.card.placeholder {
  width: clamp(56px, 6vw, 90px);
  aspect-ratio: 2.5 / 3.5;
  border-radius: 8px;
  box-shadow: 0 8px 18px rgba(0, 0, 0, 0.35);
  display: flex;
  align-items: center;
  justify-content: center;
  border: 1px dashed rgba(255, 255, 255, 0.4);
  color: rgba(255, 255, 255, 0.7);
  background: rgba(0, 0, 0, 0.2);
}

.starter img {
  width: clamp(56px, 6vw, 90px);
  aspect-ratio: 2.5 / 3.5;
  border-radius: 8px;
  box-shadow: 0 8px 18px rgba(0, 0, 0, 0.35);
  display: block;
}

.crib img {
  width: clamp(56px, 6vw, 90px);
  aspect-ratio: 2.5 / 3.5;
  border-radius: 8px;
  box-shadow: 0 8px 18px rgba(0, 0, 0, 0.35);
  display: block;
}

.crib-owner {
  margin: 8px 0 0;
  font-size: 0.85rem;
  color: #f2e7cf;
}

@media (max-width: 900px) {
  .stack {
    justify-content: flex-start;
    flex-wrap: wrap;
  }
}
</style>
