<script setup lang="ts">
import type { Card, ScoreBoard } from '@/cribbage/types/cribbage'

defineProps<{
  cards: Card[]
  reveal: boolean
  scores: ScoreBoard
  peggingPoints: ScoreBoard
  handPoints: ScoreBoard
  cardImage: (card: Card) => string
  cardLabel: (card: Card) => string
  backImage: string
}>()
</script>

<template>
  <div class="side">
    <p class="section-title">
      Computer
      <span class="score-detail" :class="{ leader: scores.computer > scores.player }">
        Score {{ scores.computer }}
      </span>
      <span class="score-detail">Pegging {{ peggingPoints.computer }}</span>
      <span class="score-detail">Hands {{ handPoints.computer }}</span>
    </p>
    <div class="hand">
      <button
        v-for="card in cards"
        :key="card.id"
        class="card"
        type="button"
        :aria-label="reveal ? cardLabel(card) : 'Hidden card'"
      >
        <img :src="reveal ? cardImage(card) : backImage" alt="" />
      </button>
    </div>
  </div>
</template>

<style scoped>
.side {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.section-title {
  text-transform: uppercase;
  letter-spacing: 0.2em;
  font-size: 0.75rem;
  color: var(--accent-gold);
  margin: 0 0 8px;
  display: flex;
  flex-wrap: wrap;
  gap: 8px 12px;
  align-items: baseline;
}

.score-detail {
  text-transform: none;
  letter-spacing: 0.08em;
  font-size: 0.7rem;
  color: var(--text-cream);
}

.score-detail.leader {
  font-weight: 700;
  font-size: 1.4rem;
}

.hand {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
}

.card {
  background: transparent;
  border: none;
  padding: 0;
  cursor: default;
}

.card img {
  width: clamp(62px, 6.6vw, 99px);
  aspect-ratio: 2.5 / 3.5;
  border-radius: 8px;
  box-shadow: 0 8px 18px var(--shadow-medium);
  display: block;
}
</style>
