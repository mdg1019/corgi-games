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
    <GameHeader
      v-model:difficulty="difficulty"
      :message="message"
      :scores="scores"
      :pegging-points="peggingPoints"
      :hand-points="handPoints"
      @new-game="newGame"
      @main-menu="goToMainMenu"
    />

    <section class="tabletop">
      <ComputerHand
        :cards="visibleComputerCards"
        :reveal="computerHandVisible"
        :card-image="cardImage"
        :card-label="cardLabel"
        :back-image="backImage"
      />

      <div class="center">
        <StarterCrib
          :starter="starter"
          :crib="crib"
          :phase="phase"
          :card-image="cardImage"
          :card-label="cardLabel"
          :back-image="backImage"
          :is-player-dealer="isPlayerDealer"
        />
      </div>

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
@import url('https://fonts.googleapis.com/css2?family=Cinzel:wght@400;600;700&family=Source+Sans+3:wght@400;600&display=swap');

:global(body) {
  margin: 0;
  background: radial-gradient(circle at top, #2f6f4f, #0f2b20 60%);
  color: #f5f2e9;
  font-family: 'Source Sans 3', 'Gill Sans', sans-serif;
}

:global(*) {
  user-select: none;
  -webkit-user-select: none;
}

.table {
  min-height: 100vh;
  padding: 32px clamp(16px, 3vw, 48px) 40px;
  display: flex;
  flex-direction: column;
  gap: 24px;
}


.tabletop {
  display: grid;
  grid-template-columns: minmax(200px, 1fr) minmax(300px, 1.2fr) minmax(200px, 1fr);
  gap: 24px;
  align-items: start;
}

.center {
  display: flex;
  flex-direction: column;
  gap: 24px;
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
