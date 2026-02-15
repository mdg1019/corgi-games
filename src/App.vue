<script setup lang="ts">
import { computed, reactive, ref } from 'vue'
import backImage from '@/assets/playing_cards/back.png'

type Suit = 'heart' | 'diamond' | 'club' | 'spade'

type Card = {
  id: string
  suit: Suit
  rank: number
}

type Player = 'player' | 'computer'
type Difficulty = 'casual' | 'standard' | 'strong'

const cardImages = import.meta.glob('/src/assets/playing_cards/*', {
  eager: true,
  import: 'default',
}) as Record<string, string>

const targetScore = 121

const difficulty = ref<Difficulty>('standard')
const scores = reactive({ player: 0, computer: 0 })
const peggingPoints = reactive({ player: 0, computer: 0 })
const handPoints = reactive({ player: 0, computer: 0 })
const roundScores = reactive({ playerHand: 0, computerHand: 0, crib: 0 })

const dealer = ref<Player>('player')
const phase = ref<'discard' | 'pegging' | 'score' | 'gameover'>('discard')
const message = ref('Select 2 cards to discard to the crib.')

const deck = ref<Card[]>([])
const playerHand = ref<Card[]>([])
const computerHand = ref<Card[]>([])
const playerDiscards = ref<Card[]>([])
const computerDiscards = ref<Card[]>([])
const crib = ref<Card[]>([])
const starter = ref<Card | null>(null)

const playerPegHand = ref<Card[]>([])
const computerPegHand = ref<Card[]>([])

const selectedDiscards = ref<string[]>([])

const pegCount = ref(0)
const pegStack = ref<Card[]>([])
const peggingLog = ref<string[]>([])
const currentTurn = ref<Player>('player')
const lastPlayedBy = ref<Player | null>(null)
const lastPlayWas31 = ref(false)
const playerGo = ref(false)
const computerGo = ref(false)

const isPlayerDealer = computed(() => dealer.value === 'player')
const computerHandVisible = computed(() => phase.value === 'score' || phase.value === 'gameover')
const visibleComputerCards = computed(() =>
  phase.value === 'pegging' ? computerPegHand.value : computerHand.value,
)
const visiblePlayerCards = computed(() =>
  phase.value === 'pegging' ? playerPegHand.value : playerHand.value,
)

const peggingCountLabel = computed(() => `Count: ${pegCount.value}`)

const playablePlayerCards = computed(() =>
  playerPegHand.value.filter((card) => pegCount.value + cardValue(card) <= 31),
)

function onPlayerCardClick(card: Card) {
  if (phase.value === 'discard') {
    toggleDiscard(card)
    return
  }
  if (phase.value === 'pegging' && currentTurn.value === 'player') {
    playCard(card)
  }
}

function cardImage(card: Card) {
  return (
    cardImages[`/src/assets/playing_cards/${card.suit}_${card.rank}.svg`] ??
    cardImages[`/src/assets/playing_cards/${card.suit}_${card.rank}.png`] ??
    ''
  )
}

function cardValue(card: Card) {
  return card.rank > 10 ? 10 : card.rank
}

function cardLabel(card: Card) {
  const rankMap: Record<number, string> = {
    1: 'A',
    11: 'J',
    12: 'Q',
    13: 'K',
  }
  const suitMap: Record<Suit, string> = {
    heart: '♥',
    diamond: '♦',
    club: '♣',
    spade: '♠',
  }
  return `${rankMap[card.rank] ?? card.rank}${suitMap[card.suit]}`
}

function createDeck(): Card[] {
  const suits: Suit[] = ['heart', 'diamond', 'club', 'spade']
  const cards: Card[] = []
  for (const suit of suits) {
    for (let rank = 1; rank <= 13; rank += 1) {
      cards.push({ id: `${suit}-${rank}-${Math.random().toString(36).slice(2, 8)}`, suit, rank })
    }
  }
  return cards
}

function shuffle(cards: Card[]) {
  const deckCopy = [...cards]
  for (let i = deckCopy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[deckCopy[i], deckCopy[j]] = [deckCopy[j], deckCopy[i]]
  }
  return deckCopy
}

function startRound() {
  deck.value = shuffle(createDeck())
  playerHand.value = deck.value.splice(0, 6)
  computerHand.value = deck.value.splice(0, 6)
  playerDiscards.value = []
  computerDiscards.value = []
  crib.value = []
  starter.value = null
  selectedDiscards.value = []
  pegCount.value = 0
  pegStack.value = []
  peggingLog.value = []
  lastPlayedBy.value = null
  lastPlayWas31.value = false
  playerGo.value = false
  computerGo.value = false
  playerPegHand.value = []
  computerPegHand.value = []
  roundScores.playerHand = 0
  roundScores.computerHand = 0
  roundScores.crib = 0
  phase.value = 'discard'
  message.value = 'Select 2 cards to discard to the crib.'
}

function newGame() {
  scores.player = 0
  scores.computer = 0
  peggingPoints.player = 0
  peggingPoints.computer = 0
  handPoints.player = 0
  handPoints.computer = 0
  dealer.value = 'player'
  startRound()
}

function toggleDiscard(card: Card) {
  if (phase.value !== 'discard') return
  const index = selectedDiscards.value.indexOf(card.id)
  if (index >= 0) {
    selectedDiscards.value.splice(index, 1)
    return
  }
  if (selectedDiscards.value.length < 2) {
    selectedDiscards.value.push(card.id)
  }
}

function confirmDiscard() {
  if (phase.value !== 'discard' || selectedDiscards.value.length !== 2) return
  const discards: Card[] = []
  playerHand.value = playerHand.value.filter((card) => {
    if (selectedDiscards.value.includes(card.id)) {
      discards.push(card)
      return false
    }
    return true
  })
  playerDiscards.value = discards
  selectedDiscards.value = []

  const computerDiscardChoices = chooseComputerDiscards()
  computerDiscards.value = computerDiscardChoices
  computerHand.value = computerHand.value.filter(
    (card) => !computerDiscardChoices.some((discard) => discard.id === card.id),
  )

  crib.value = [...playerDiscards.value, ...computerDiscards.value]
  starter.value = deck.value.shift() ?? null

  if (starter.value && starter.value.rank === 11) {
    const heelsPoints = 2
    if (dealer.value === 'player') {
      scores.player += heelsPoints
    } else {
      scores.computer += heelsPoints
    }
    message.value = 'Starter is a jack. Dealer scores 2 for his heels.'
  } else {
    message.value = 'Pegging begins. Try to reach 15 or 31.'
  }

  playerPegHand.value = [...playerHand.value]
  computerPegHand.value = [...computerHand.value]
  phase.value = 'pegging'
  currentTurn.value = dealer.value === 'player' ? 'computer' : 'player'

  if (currentTurn.value === 'computer') {
    queueComputerTurn()
  }
}

function chooseComputerDiscards() {
  const hand = [...computerHand.value]
  if (difficulty.value === 'casual') {
    const copy = [...hand]
    const choices: Card[] = []
    while (choices.length < 2) {
      const index = Math.floor(Math.random() * copy.length)
      choices.push(copy.splice(index, 1)[0])
    }
    return choices
  }

  const remaining = [...deck.value]
  const cribSamples = difficulty.value === 'strong' ? 90 : 40
  let bestDiscards: Card[] = hand.slice(0, 2)
  let bestScore = -Infinity

  for (let i = 0; i < hand.length; i += 1) {
    for (let j = i + 1; j < hand.length; j += 1) {
      const discards = [hand[i], hand[j]]
      const keep = hand.filter((card) => card.id !== hand[i].id && card.id !== hand[j].id)
      const expectedHand = expectedHandScore(keep, remaining, false)
      const cribPotential = expectedCribValue(discards, remaining, cribSamples)
      const totalScore =
        expectedHand + (dealer.value === 'computer' ? cribPotential : -cribPotential)

      if (totalScore > bestScore) {
        bestScore = totalScore
        bestDiscards = discards
      }
    }
  }

  return bestDiscards
}

function expectedHandScore(hand: Card[], remainingDeck: Card[], isCrib: boolean) {
  if (remainingDeck.length === 0) return 0
  let total = 0
  for (const starterCard of remainingDeck) {
    total += scoreHand(hand, starterCard, isCrib)
  }
  return total / remainingDeck.length
}

function expectedCribValue(discards: Card[], remainingDeck: Card[], sampleLimit = 60) {
  const samples = Math.min(sampleLimit, remainingDeck.length)
  let total = 0
  for (let i = 0; i < samples; i += 1) {
    const sampleDeck = shuffle(remainingDeck)
    const oppDiscards = sampleDeck.slice(0, 2)
    const starterCard = sampleDeck[2]
    if (!starterCard) continue
    const cribHand = [...discards, ...oppDiscards]
    total += scoreHand(cribHand, starterCard, true)
  }
  return samples === 0 ? 0 : total / samples
}

function suggestPlayerDiscards() {
  if (phase.value !== 'discard') return
  const hand = [...playerHand.value]
  const remaining = [...deck.value]
  const cribSamples = difficulty.value === 'strong' ? 90 : 40
  let bestDiscards: Card[] = hand.slice(0, 2)
  let bestScore = -Infinity

  for (let i = 0; i < hand.length; i += 1) {
    for (let j = i + 1; j < hand.length; j += 1) {
      const discards = [hand[i], hand[j]]
      const keep = hand.filter((card) => card.id !== hand[i].id && card.id !== hand[j].id)
      const expectedHand = expectedHandScore(keep, remaining, false)
      const cribPotential = expectedCribValue(discards, remaining, cribSamples)
      const totalScore = expectedHand + (dealer.value === 'player' ? cribPotential : -cribPotential)

      if (totalScore > bestScore) {
        bestScore = totalScore
        bestDiscards = discards
      }
    }
  }

  selectedDiscards.value = bestDiscards.map((card) => card.id)
  message.value = `Hint: discard ${bestDiscards.map(cardLabel).join(' and ')}.`
}

function playableCards(hand: Card[]) {
  return hand.filter((card) => pegCount.value + cardValue(card) <= 31)
}

function playableCardsFrom(hand: Card[], count: number) {
  return hand.filter((card) => count + cardValue(card) <= 31)
}

function scorePegPlay(stack: Card[], newCard: Card) {
  const newCount = pegCount.value + cardValue(newCard)
  let points = 0
  const messages: string[] = []

  if (newCount === 15) {
    points += 2
    messages.push('15 for 2')
  }
  if (newCount === 31) {
    points += 2
    messages.push('31 for 2')
  }

  const tempStack = [...stack, newCard]
  let sameRankCount = 1
  for (let i = tempStack.length - 2; i >= 0; i -= 1) {
    if (tempStack[i].rank === newCard.rank) {
      sameRankCount += 1
    } else {
      break
    }
  }
  if (sameRankCount === 2) {
    points += 2
    messages.push('Pair for 2')
  } else if (sameRankCount === 3) {
    points += 6
    messages.push('Three of a kind for 6')
  } else if (sameRankCount === 4) {
    points += 12
    messages.push('Four of a kind for 12')
  }

  let runScore = 0
  for (let length = Math.min(7, tempStack.length); length >= 3; length -= 1) {
    const slice = tempStack.slice(-length)
    const ranks = slice.map((card) => card.rank).sort((a, b) => a - b)
    const hasDuplicates = new Set(ranks).size !== ranks.length
    if (hasDuplicates) continue
    let isRun = true
    for (let i = 1; i < ranks.length; i += 1) {
      if (ranks[i] !== ranks[i - 1] + 1) {
        isRun = false
        break
      }
    }
    if (isRun) {
      runScore = length
      break
    }
  }
  if (runScore > 0) {
    points += runScore
    messages.push(`Run of ${runScore} for ${runScore}`)
  }

  return { points, messages }
}

function addPoints(player: Player, points: number) {
  if (points <= 0) return
  scores[player] += points
  peggingPoints[player] += points
}

function logPegging(messageText: string) {
  peggingLog.value.unshift(messageText)
  if (peggingLog.value.length > 6) {
    peggingLog.value.pop()
  }
}

function doPlay(player: Player, card: Card) {
  const hand = player === 'player' ? playerPegHand : computerPegHand
  const index = hand.value.findIndex((item) => item.id === card.id)
  if (index === -1) return

  hand.value.splice(index, 1)
  const { points, messages } = scorePegPlay(pegStack.value, card)
  pegStack.value.push(card)
  pegCount.value += cardValue(card)
  lastPlayedBy.value = player
  lastPlayWas31.value = pegCount.value === 31

  if (points > 0) {
    addPoints(player, points)
  }

  logPegging(
    `${player === 'player' ? 'You' : 'Computer'} played ${cardLabel(card)}${
      messages.length ? ` (${messages.join(', ')})` : ''
    }. Count is ${pegCount.value}.`,
  )

  if (pegCount.value === 31) {
    endSequence('thirtyone')
    return
  }

  updateTurnAfterPlay(player)
}

function updateTurnAfterPlay(player: Player) {
  const other: Player = player === 'player' ? 'computer' : 'player'
  const otherHand = other === 'player' ? playerPegHand.value : computerPegHand.value
  const playerHandLocal = player === 'player' ? playerPegHand.value : computerPegHand.value

  const otherPlayable = playableCards(otherHand).length > 0
  if (!otherPlayable) {
    if (other === 'player') {
      playerGo.value = true
    } else {
      computerGo.value = true
    }

    const currentPlayable = playableCards(playerHandLocal).length > 0
    if (currentPlayable) {
      currentTurn.value = player
      if (player === 'computer') {
        queueComputerTurn()
      }
      return
    }

    endSequence('go')
    return
  }

  currentTurn.value = other
  if (currentTurn.value === 'computer') {
    queueComputerTurn()
  }
}

function endSequence(reason: 'go' | 'thirtyone') {
  if (reason === 'go' && !lastPlayWas31.value && lastPlayedBy.value) {
    addPoints(lastPlayedBy.value, 1)
    logPegging(`${lastPlayedBy.value === 'player' ? 'You' : 'Computer'} score 1 for go.`)
  }

  pegCount.value = 0
  pegStack.value = []
  playerGo.value = false
  computerGo.value = false

  if (playerPegHand.value.length === 0 && computerPegHand.value.length === 0) {
    finishPegging()
    return
  }

  if (lastPlayedBy.value) {
    currentTurn.value = lastPlayedBy.value
  }

  if (currentTurn.value === 'computer') {
    queueComputerTurn()
  }
}

function finishPegging() {
  if (!lastPlayWas31.value && lastPlayedBy.value) {
    addPoints(lastPlayedBy.value, 1)
    logPegging(`${lastPlayedBy.value === 'player' ? 'You' : 'Computer'} score 1 for last card.`)
  }

  phase.value = 'score'
  computeRoundScores()
}

function computeRoundScores() {
  if (!starter.value) return

  const playerScore = scoreHand(playerHand.value, starter.value, false)
  const computerScore = scoreHand(computerHand.value, starter.value, false)
  const cribScore = scoreHand(crib.value, starter.value, true)

  roundScores.playerHand = playerScore
  roundScores.computerHand = computerScore
  roundScores.crib = cribScore

  const nonDealer: Player = dealer.value === 'player' ? 'computer' : 'player'
  if (nonDealer === 'player') {
    scores.player += playerScore
    handPoints.player += playerScore
    scores.computer += computerScore
    handPoints.computer += computerScore
  } else {
    scores.computer += computerScore
    handPoints.computer += computerScore
    scores.player += playerScore
    handPoints.player += playerScore
  }

  if (dealer.value === 'player') {
    scores.player += cribScore
    handPoints.player += cribScore
  } else {
    scores.computer += cribScore
    handPoints.computer += cribScore
  }

  if (scores.player >= targetScore || scores.computer >= targetScore) {
    phase.value = 'gameover'
    message.value = scores.player >= targetScore ? 'You win the game!' : 'Computer wins the game!'
  } else {
    message.value = 'Round scored. Ready for the next deal.'
  }
}

function scoreHand(hand: Card[], starterCard: Card, isCrib: boolean) {
  const cards = [...hand, starterCard]
  let points = 0

  const values = cards.map(cardValue)
  const combos = 1 << values.length
  for (let mask = 1; mask < combos; mask += 1) {
    let sum = 0
    for (let i = 0; i < values.length; i += 1) {
      if (mask & (1 << i)) sum += values[i]
    }
    if (sum === 15) points += 2
  }

  const rankCounts: Record<number, number> = {}
  for (const card of cards) {
    rankCounts[card.rank] = (rankCounts[card.rank] ?? 0) + 1
  }

  for (const count of Object.values(rankCounts)) {
    if (count >= 2) {
      points += (count * (count - 1))
    }
  }

  const runScore = scoreRuns(rankCounts)
  points += runScore

  const suitsInHand = hand.map((card) => card.suit)
  const allSameSuit = suitsInHand.every((suit) => suit === suitsInHand[0])
  if (allSameSuit) {
    if (starterCard.suit === suitsInHand[0]) {
      points += 5
    } else if (!isCrib) {
      points += 4
    }
  } else if (isCrib) {
    // No flush points in crib unless all five cards match.
  }

  if (hand.some((card) => card.rank === 11 && card.suit === starterCard.suit)) {
    points += 1
  }

  return points
}

function scoreRuns(rankCounts: Record<number, number>) {
  let maxRun = 0
  let runScore = 0
  for (let start = 1; start <= 13; start += 1) {
    if (!rankCounts[start]) continue
    let length = 0
    let multiplicity = 1
    for (let rank = start; rank <= 13; rank += 1) {
      if (!rankCounts[rank]) break
      length += 1
      multiplicity *= rankCounts[rank]
    }
    if (length >= 3) {
      if (length > maxRun) {
        maxRun = length
        runScore = length * multiplicity
      } else if (length === maxRun) {
        runScore += length * multiplicity
      }
    }
  }
  return runScore
}

function playCard(card: Card) {
  if (phase.value !== 'pegging' || currentTurn.value !== 'player') return
  if (pegCount.value + cardValue(card) > 31) return
  doPlay('player', card)
}

function playerGoAction() {
  if (phase.value !== 'pegging' || currentTurn.value !== 'player') return
  playerGo.value = true
  logPegging('You say go.')
  if (computerGo.value || playableCards(computerPegHand.value).length === 0) {
    endSequence('go')
  } else {
    currentTurn.value = 'computer'
    queueComputerTurn()
  }
}

function chooseComputerPlay() {
  const playable = playableCards(computerPegHand.value)
  if (playable.length === 0) return null

  if (difficulty.value === 'casual') {
    return playable[Math.floor(Math.random() * playable.length)]
  }

  let bestCard = playable[0]
  let bestScore = -Infinity

  for (const card of playable) {
    const { points } = scorePegPlay(pegStack.value, card)
    const newCount = pegCount.value + cardValue(card)
    const newStack = [...pegStack.value, card]

    let opponentBest = 0
    if (difficulty.value === 'strong') {
      const opponentPlayable = playableCardsFrom(playerPegHand.value, newCount)
      for (const oppCard of opponentPlayable) {
        const oppScore = scorePegPlay(newStack, oppCard).points
        if (oppScore > opponentBest) opponentBest = oppScore
      }
    }

    const flexibility = playableCardsFrom(
      computerPegHand.value.filter((c) => c.id !== card.id),
      newCount,
    ).length

    const totalScore = points - opponentBest + flexibility * (difficulty.value === 'strong' ? 0.2 : 0.1)
    if (totalScore > bestScore) {
      bestScore = totalScore
      bestCard = card
    }
  }

  return bestCard
}

function queueComputerTurn() {
  if (phase.value !== 'pegging' || currentTurn.value !== 'computer') return
  setTimeout(() => {
    if (phase.value !== 'pegging' || currentTurn.value !== 'computer') return
    const playable = playableCards(computerPegHand.value)
    if (playable.length === 0) {
      computerGo.value = true
      logPegging('Computer says go.')
      if (playerGo.value || playableCards(playerPegHand.value).length === 0) {
        endSequence('go')
      } else {
        currentTurn.value = 'player'
      }
      return
    }

    const card = chooseComputerPlay()
    if (!card) return
    doPlay('computer', card)
  }, 650)
}

function nextRound() {
  if (phase.value === 'gameover') {
    newGame()
    return
  }
  dealer.value = dealer.value === 'player' ? 'computer' : 'player'
  startRound()
}

newGame()
</script>

<template>
  <main class="table">
    <header class="header">
      <div>
        <p class="eyebrow">Cribbage Lounge</p>
        <h1>Race to 121</h1>
        <p class="message">{{ message }}</p>
        <div class="difficulty">
          <span class="difficulty-label">Difficulty</span>
          <select v-model="difficulty" aria-label="Difficulty">
            <option value="casual">Casual</option>
            <option value="standard">Standard</option>
            <option value="strong">Strong</option>
          </select>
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

    <section class="tabletop">
      <div class="side">
        <p class="section-title">Computer</p>
        <div class="hand">
          <button
            v-for="card in visibleComputerCards"
            :key="card.id"
            class="card"
            type="button"
            :aria-label="computerHandVisible ? cardLabel(card) : 'Hidden card'"
          >
            <img :src="computerHandVisible ? cardImage(card) : backImage" alt="" />
          </button>
        </div>
      </div>

      <div class="center">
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
              <img v-for="n in 4" :key="n" :src="backImage" alt="" />
            </div>
            <p class="crib-owner">Dealer: {{ isPlayerDealer ? 'You' : 'Computer' }}</p>
          </div>
        </div>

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
      </div>

      <div class="side">
        <p class="section-title">You</p>
        <div class="hand">
          <button
            v-for="card in visiblePlayerCards"
            :key="card.id"
            class="card"
            type="button"
            :class="{
              selectable: phase === 'discard',
              selected: selectedDiscards.includes(card.id),
              playable:
                phase === 'pegging' &&
                currentTurn === 'player' &&
                pegCount + cardValue(card) <= 31,
            }"
            @click="onPlayerCardClick(card)"
            :aria-pressed="selectedDiscards.includes(card.id)"
            :disabled="
              phase === 'pegging' &&
              (currentTurn !== 'player' || pegCount + cardValue(card) > 31)
            "
          >
            <img :src="cardImage(card)" :alt="cardLabel(card)" />
          </button>
        </div>
      </div>
    </section>

    <section class="actions">
      <button
        v-if="phase === 'discard'"
        type="button"
        class="primary"
        :disabled="selectedDiscards.length !== 2"
        @click="confirmDiscard"
      >
        Send to Crib
      </button>
      <button
        v-if="phase === 'discard'"
        type="button"
        class="secondary"
        @click="suggestPlayerDiscards"
      >
        Hint
      </button>
      <button
        v-if="phase === 'pegging' && currentTurn === 'player'"
        type="button"
        class="secondary"
        :disabled="playablePlayerCards.length > 0"
        @click="playerGoAction"
      >
        Go
      </button>
      <button v-if="phase === 'score'" type="button" class="primary" @click="nextRound">
        Next Deal
      </button>
      <button v-if="phase === 'gameover'" type="button" class="primary" @click="nextRound">
        New Game
      </button>
    </section>

    <section class="summary" v-if="phase === 'score' || phase === 'gameover'">
      <div class="summary-card">
        <h2>Round Summary</h2>
        <p>Your hand: {{ roundScores.playerHand }} points</p>
        <p>Computer hand: {{ roundScores.computerHand }} points</p>
        <p>Crib: {{ roundScores.crib }} points ({{ isPlayerDealer ? 'You' : 'Computer' }})</p>
      </div>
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

.table {
  min-height: 100vh;
  padding: 32px clamp(16px, 3vw, 48px) 40px;
  display: flex;
  flex-direction: column;
  gap: 24px;
}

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
  color: #f7d37a;
  margin: 0 0 8px;
}

h1 {
  font-family: 'Cinzel', 'Times New Roman', serif;
  font-weight: 700;
  margin: 0 0 8px;
  font-size: clamp(2rem, 4vw, 3rem);
}

.message {
  margin: 0;
  max-width: 480px;
  color: #f2e7cf;
}

.difficulty {
  margin-top: 12px;
  display: inline-flex;
  align-items: center;
  gap: 10px;
  padding: 8px 12px;
  border-radius: 999px;
  background: rgba(0, 0, 0, 0.25);
  border: 1px solid rgba(255, 255, 255, 0.2);
}

.difficulty-label {
  text-transform: uppercase;
  letter-spacing: 0.2em;
  font-size: 0.7rem;
  color: #f7d37a;
}

.difficulty select {
  background: rgba(255, 255, 255, 0.12);
  color: #f5f2e9;
  border: 1px solid rgba(255, 255, 255, 0.3);
  border-radius: 999px;
  padding: 6px 12px;
  font-weight: 600;
  cursor: pointer;
}

.difficulty select:focus {
  outline: 2px solid #f7d37a;
  outline-offset: 2px;
}

.scoreboard {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(160px, 1fr));
  gap: 16px;
  min-width: min(420px, 100%);
}

.scorecard {
  background: linear-gradient(160deg, rgba(255, 255, 255, 0.08), rgba(255, 255, 255, 0.02));
  border: 1px solid rgba(255, 255, 255, 0.15);
  border-radius: 16px;
  padding: 16px;
  backdrop-filter: blur(6px);
}

.scorecard .label {
  margin: 0;
  font-size: 0.85rem;
  text-transform: uppercase;
  letter-spacing: 0.2em;
  color: #f7d37a;
}

.scorecard .score {
  margin: 8px 0;
  font-size: 2rem;
  font-weight: 600;
}

.scorecard .detail {
  margin: 4px 0;
  color: #f2e7cf;
  font-size: 0.9rem;
}

.tabletop {
  display: grid;
  grid-template-columns: minmax(200px, 1fr) minmax(300px, 1.2fr) minmax(200px, 1fr);
  gap: 24px;
  align-items: start;
}

.side {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.section-title {
  text-transform: uppercase;
  letter-spacing: 0.2em;
  font-size: 0.75rem;
  color: #f7d37a;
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

.card img,
.card.placeholder {
  width: clamp(56px, 6vw, 90px);
  aspect-ratio: 2.5 / 3.5;
  border-radius: 8px;
  box-shadow: 0 8px 18px rgba(0, 0, 0, 0.35);
  display: block;
}

.card.placeholder {
  display: flex;
  align-items: center;
  justify-content: center;
  border: 1px dashed rgba(255, 255, 255, 0.4);
  color: rgba(255, 255, 255, 0.7);
  background: rgba(0, 0, 0, 0.2);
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
  outline: 2px solid #f7d37a;
  outline-offset: 2px;
}

.card.playable {
  cursor: pointer;
  transition: transform 0.2s ease;
}

.card.playable:hover {
  transform: translateY(-6px);
}

.center {
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.stack {
  display: flex;
  gap: 24px;
  justify-content: space-between;
  flex-wrap: wrap;
}

.starter,
.crib {
  display: flex;
  align-items: center;
  gap: 8px;
}

.crib img {
  width: clamp(36px, 4vw, 60px);
  border-radius: 6px;
}

.crib-owner {
  margin: 8px 0 0;
  font-size: 0.85rem;
  color: #f2e7cf;
}

.peg-area {
  background: rgba(0, 0, 0, 0.25);
  border: 1px solid rgba(255, 255, 255, 0.12);
  border-radius: 16px;
  padding: 16px;
  display: flex;
  flex-direction: column;
  gap: 12px;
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
}

.actions {
  display: flex;
  gap: 12px;
  flex-wrap: wrap;
}

button.primary,
button.secondary {
  border: none;
  border-radius: 999px;
  padding: 12px 24px;
  font-size: 0.95rem;
  cursor: pointer;
  font-weight: 600;
}

button.primary {
  background: linear-gradient(120deg, #f7d37a, #f09c3c);
  color: #0f2b20;
}

button.primary:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

button.secondary {
  background: rgba(255, 255, 255, 0.15);
  color: #f5f2e9;
  border: 1px solid rgba(255, 255, 255, 0.25);
}

.summary {
  display: flex;
  justify-content: flex-end;
}

.summary-card {
  background: rgba(0, 0, 0, 0.25);
  border: 1px solid rgba(255, 255, 255, 0.18);
  border-radius: 16px;
  padding: 16px 20px;
  min-width: min(320px, 100%);
}

.summary-card h2 {
  margin: 0 0 8px;
  font-family: 'Cinzel', 'Times New Roman', serif;
}

@media (max-width: 900px) {
  .tabletop {
    grid-template-columns: 1fr;
  }

  .stack {
    justify-content: flex-start;
  }

  .summary {
    justify-content: flex-start;
  }
}
</style>
