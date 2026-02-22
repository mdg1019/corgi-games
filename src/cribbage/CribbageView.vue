<script setup lang="ts">
import { useRouter } from 'vue-router'
import backImage from '@/assets/playing_cards/back.png'
import ActionsBar from '@/cribbage/components/ActionsBar.vue'
import ComputerHand from '@/cribbage/components/ComputerHand.vue'
import GameHeader from '@/cribbage/components/GameHeader.vue'
import PeggingArea from '@/cribbage/components/PeggingArea.vue'
import PlayerHand from '@/cribbage/components/PlayerHand.vue'
import RoundSummary from '@/cribbage/components/RoundSummary.vue'
import StarterCrib from '@/cribbage/components/StarterCrib.vue'
import { useCribbageGame } from '@/cribbage/composables/useCribbageGame'

const {
  difficulty,
  scores,
  peggingPoints,
  handPoints,
  roundScores,
  phase,
  message,
  crib,
  starter,
  pegStack,
  peggingLog,
  pegCount,
  selectedDiscards,
  currentTurn,
  isPlayerDealer,
  computerHandVisible,
  visibleComputerCards,
  visiblePlayerCards,
  peggingCountLabel,
  playablePlayerCards,
  cardImage,
  cardLabel,
  onPlayerCardClick,
  confirmDiscard,
  playerGoAction,
  nextRound,
  newGame,
  cardValue,
} = useCribbageGame()

const router = useRouter()

const goToMainMenu = () => {
  router.push({ name: 'menu' })
}
</script>

<template>
  <main class="table">
    <section class="top-bar" :class="{ 'player-dealer': isPlayerDealer }">
      <StarterCrib
        class="top-crib"
        :starter="starter"
        :crib="crib"
        :phase="phase"
        :card-image="cardImage"
        :card-label="cardLabel"
        :back-image="backImage"
        :is-player-dealer="isPlayerDealer"
      />
      <GameHeader
        v-model:difficulty="difficulty"
        :message="message"
        @new-game="newGame"
        @main-menu="goToMainMenu"
      />
    </section>

    <section class="tabletop">
      <ComputerHand
        :cards="visibleComputerCards"
        :reveal="computerHandVisible"
        :card-image="cardImage"
        :card-label="cardLabel"
        :back-image="backImage"
        :scores="scores"
        :pegging-points="peggingPoints"
        :hand-points="handPoints"
      />

      <PlayerHand
        :cards="visiblePlayerCards"
        :selected-ids="selectedDiscards"
        :phase="phase"
        :current-turn="currentTurn"
        :peg-count="pegCount"
        :card-value="cardValue"
        :card-image="cardImage"
        :card-label="cardLabel"
        :on-card-click="onPlayerCardClick"
        :scores="scores"
        :pegging-points="peggingPoints"
        :hand-points="handPoints"
      />
    </section>

    <section class="below-grid">
      <ActionsBar
        :phase="phase"
        :selected-discards-count="selectedDiscards.length"
        :current-turn="currentTurn"
        :playable-player-cards-count="playablePlayerCards.length"
        @confirm-discard="confirmDiscard"
        @player-go="playerGoAction"
        @next-round="nextRound"
      />

      <PeggingArea
        v-if="phase !== 'discard'"
        :peg-stack="pegStack"
        :pegging-log="peggingLog"
        :pegging-count-label="peggingCountLabel"
        :card-image="cardImage"
        :card-label="cardLabel"
      />

      <RoundSummary
        class="summary-slot"
        :phase="phase"
        :round-scores="roundScores"
        :is-player-dealer="isPlayerDealer"
      />
    </section>
  </main>
</template>

<style scoped>
:global(body) {
  margin: 0;
  background: var(--table-bg);
  color: var(--text-cream);
  font-family: var(--font-body);
}

:global(*) {
  user-select: none;
  -webkit-user-select: none;
}

.table {
  min-height: 100vh;
  box-sizing: border-box;
  padding: 32px clamp(16px, 3vw, 48px) 40px;
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.top-bar {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 24px;
  flex-wrap: wrap;
}

.top-bar.player-dealer {
  flex-direction: row-reverse;
}

.top-crib {
  flex: 0 0 auto;
}


.tabletop {
  display: grid;
  grid-template-columns: minmax(200px, 1fr) minmax(200px, 1fr);
  gap: 24px;
  align-items: start;
}

.below-grid {
  display: grid;
  grid-template-columns: minmax(140px, 15%) minmax(420px, 55%) minmax(320px, 30%);
  gap: 24px;
  align-items: stretch;
}

@media (max-width: 900px) {
  .tabletop {
    grid-template-columns: 1fr;
  }

  .below-grid {
    grid-template-columns: 1fr;
  }
}
</style>
