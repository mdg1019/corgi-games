<script setup lang="ts">
import type { Card } from '@/cribbage/types/cribbage'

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
      <p v-for="(entry, index) in peggingLog" :key="`${entry}-${index}`">{{ entry }}</p>
    </div>
  </div>
</template>

<style scoped>
.section-title {
  text-transform: uppercase;
  letter-spacing: 0.2em;
  font-size: 0.75rem;
  color: var(--accent-gold);
  margin: 0 0 8px;
}

.peg-area {
  background: var(--panel-tint-heavy);
  border: 1px solid var(--glass-border-soft);
  border-radius: 16px;
  padding: 16px;
  display: flex;
  flex-direction: column;
  gap: 12px;
  height: 400px;
  overflow: hidden;
}

.peg-header {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
}

.count {
  font-weight: 600;
  font-size: 0.75rem;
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
  color: var(--text-cream);
  display: grid;
  gap: 0px;
  line-height: 1.05;
  overflow-y: auto;
  padding-right: 4px;
}
</style>
