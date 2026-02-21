<script setup lang="ts">
import type { Card } from '@/cribbage/types/cribbage'

defineProps<{
  cards: Card[]
  reveal: boolean
  cardImage: (card: Card) => string
  cardLabel: (card: Card) => string
  backImage: string
}>()
</script>

<template>
  <div class="side">
    <p class="section-title">Computer</p>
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
  width: clamp(56px, 6vw, 90px);
  aspect-ratio: 2.5 / 3.5;
  border-radius: 8px;
  box-shadow: 0 8px 18px var(--shadow-medium);
  display: block;
}
</style>
