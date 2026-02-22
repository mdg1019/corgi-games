<script setup lang="ts">
import type { Card, Player, ScoreBoard } from '@/cribbage/types/cribbage'

defineProps<{
  cards: Card[]
  selectedIds: string[]
  phase: 'discard' | 'pegging' | 'score' | 'gameover'
  currentTurn: Player
  pegCount: number
  scores: ScoreBoard
  peggingPoints: ScoreBoard
  handPoints: ScoreBoard
  cardValue: (card: Card) => number
  cardImage: (card: Card) => string
  cardLabel: (card: Card) => string
  onCardClick: (card: Card) => void
}>()
</script>

<template>
  <div class="side">
    <p class="section-title">
      You
      <span class="score-detail" :class="{ leader: scores.player > scores.computer }">
        Score {{ scores.player }}
      </span>
      <span class="score-detail">Pegging {{ peggingPoints.player }}</span>
      <span class="score-detail">Hands {{ handPoints.player }}</span>
    </p>
    <div class="hand">
      <button
        v-for="card in cards"
        :key="card.id"
        class="card"
        type="button"
        :class="{
          selectable: phase === 'discard',
          selected: selectedIds.includes(card.id),
          playable:
            phase === 'pegging' &&
            currentTurn === 'player' &&
            pegCount + cardValue(card) <= 31,
        }"
        @click="onCardClick(card)"
        :aria-pressed="selectedIds.includes(card.id)"
        :disabled="
          phase === 'pegging' &&
          (currentTurn !== 'player' || pegCount + cardValue(card) > 31)
        "
      >
        <img :src="cardImage(card)" :alt="cardLabel(card)" />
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

.card.selectable {
  cursor: pointer;
  transition: transform 0.2s ease;
}

.card.selectable:hover {
  transform: translateY(-6px);
}

.card.selected {
  transform: translateY(-10px);
  outline: 2px solid var(--accent-gold);
  outline-offset: 2px;
}

.card.playable {
  cursor: pointer;
  transition: transform 0.2s ease;
}

.card.playable:hover {
  transform: translateY(-6px);
}
</style>
