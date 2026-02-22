<script setup lang="ts">
import { computed } from 'vue'
import CorgiButton from '@/components/CorgiButton.vue'
import CorgiSelect from '@/components/CorgiSelect.vue'
import type { Difficulty, ScoreBoard } from '@/cribbage/types/cribbage'

const props = defineProps<{ 
  message: string
  difficulty: Difficulty
  scores: ScoreBoard
  peggingPoints: ScoreBoard
  handPoints: ScoreBoard
}>()

const emit = defineEmits<{ 
  (e: 'update:difficulty', value: Difficulty): void
  (e: 'new-game'): void
  (e: 'main-menu'): void
}>()

const difficultyModel = computed({
  get: () => props.difficulty,
  set: (value: Difficulty) => emit('update:difficulty', value),
})

const difficultyOptions = [
  { label: 'Casual', value: 'casual' },
  { label: 'Standard', value: 'standard' },
  { label: 'Strong', value: 'strong' },
]

const confirmNewGame = () => {
  if (window.confirm('Start a new game? Current progress will be lost.')) {
    emit('new-game')
  }
}
</script>

<template>
  <header class="header">
    <div>
      <p class="eyebrow">Corgi Cribbage</p>
      <p class="message">{{ message }}</p>
      <div class="difficulty">
        <span class="difficulty-label">Difficulty</span>
        <CorgiSelect
          v-model="difficultyModel"
          aria-label="Difficulty"
          :options="difficultyOptions"
        />
        <CorgiButton type="button" @click="confirmNewGame">New Game</CorgiButton>
        <CorgiButton type="button" @click="emit('main-menu')">Main Menu</CorgiButton>
      </div>
    </div>
    <div class="scoreboard">
      <div class="scorecard">
        <p class="label">You</p>
        <p class="score">{{ scores.player }}</p>
        <p class="detail">Pegging {{ peggingPoints.player }}</p>
        <p class="detail">Hands {{ handPoints.player }}</p>
      </div>
      <div class="scorecard">
        <p class="label">Computer</p>
        <p class="score">{{ scores.computer }}</p>
        <p class="detail">Pegging {{ peggingPoints.computer }}</p>
        <p class="detail">Hands {{ handPoints.computer }}</p>
      </div>
    </div>
  </header>
</template>

<style scoped>
.header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 24px;
  flex-wrap: wrap;
}

.eyebrow {
  text-transform: uppercase;
  letter-spacing: 0.3em;
  font-size: 0.7rem;
  color: var(--accent-gold);
  margin: 0 0 8px;
}

.message {
  margin: 0;
  max-width: 480px;
  color: var(--text-cream);
}

.difficulty {
  margin-top: 12px;
  display: inline-flex;
  align-items: center;
  gap: 10px;
  padding: 8px 12px;
  border-radius: 999px;
  background: var(--panel-tint-heavy);
  border: 1px solid var(--glass-border-strong);
}

.difficulty-label {
  text-transform: uppercase;
  letter-spacing: 0.2em;
  font-size: 0.7rem;
  color: var(--accent-gold);
}

.scoreboard {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(160px, 1fr));
  gap: 16px;
  min-width: min(420px, 100%);
}

.scorecard {
  background: linear-gradient(160deg, var(--glass-fill), var(--glass-border-soft));
  border: 1px solid var(--glass-border);
  border-radius: 16px;
  padding: 8px;
  backdrop-filter: blur(6px);
}

.scorecard .label {
  margin: 0;
  font-size: 0.85rem;
  text-transform: uppercase;
  letter-spacing: 0.2em;
  color: var(--accent-gold);
}

.scorecard .score {
  margin: 0;
  font-size: 2rem;
  font-weight: 600;
}

.scorecard .detail {
  margin: 0;
  color: var(--text-cream);
  font-size: 0.9rem;
}
</style>
