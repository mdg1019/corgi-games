<script setup lang="ts">
import { computed } from 'vue'
import CorgiButton from '@/components/CorgiButton.vue'
import CorgiSelect from '@/components/CorgiSelect.vue'
import type { Difficulty, ScoreBoard } from '@/cribbage/types/cribbage'

const props = defineProps<{ 
  message: string
  difficulty: Difficulty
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

</style>
