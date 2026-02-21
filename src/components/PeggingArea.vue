<script setup lang="ts">
import type { Card } from '@/types/cribbage'

defineProps<{
  pegStack: Card[]
  peggingLog: string[]
  peggingCountLabel: string
  cardImage: (card: Card) => string
  cardLabel: (card: Card) => string
}>()
</script>

<template>
  <div class="peg-area">
    <div class="peg-header">
      <p class="section-title">Pegging</p>
      <p class="count">{{ peggingCountLabel }}</p>
    </div>
    <div class="peg-stack">
      <img
        v-for="card in pegStack"
        :key="card.id"
        :src="cardImage(card)"
        :alt="cardLabel(card)"
      />
    </div>
    <div class="peg-log">
      <p v-for="entry in peggingLog" :key="entry">{{ entry }}</p>
    </div>
  </div>
</template>

<style scoped>
.section-title {
  text-transform: uppercase;
  letter-spacing: 0.2em;
  font-size: 0.75rem;
  color: #f7d37a;
  margin: 0 0 8px;
}

.peg-area {
  background: rgba(0, 0, 0, 0.25);
  border: 1px solid rgba(255, 255, 255, 0.12);
  border-radius: 16px;
  padding: 16px;
  display: flex;
  flex-direction: column;
  gap: 12px;
  height: 400px;
  overflow: hidden;
  transform: translateY(-90px);
}

.peg-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.count {
  font-weight: 600;
  margin: 0;
}

.peg-stack {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.peg-stack img {
  width: clamp(44px, 5vw, 70px);
  border-radius: 6px;
}

.peg-log {
  font-size: 0.85rem;
  color: #f2e7cf;
  display: grid;
  gap: 6px;
  overflow-y: auto;
  padding-right: 4px;
}
</style>
