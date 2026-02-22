import { computed, reactive, ref, watch } from 'vue'
import type { Card, Difficulty, Player, RoundScores, ScoreBoard, Suit } from '@/cribbage/types/cribbage'
import { cardValue, scoreHand, scorePegPlay } from '@/cribbage/utils/cribbageScoring'

const targetScore = 121
const STORAGE_KEY = 'cribbage-game-v1'

const cardImages = import.meta.glob('/src/assets/playing_cards/*', {
  eager: true,
  import: 'default',
}) as Record<string, string>

export function useCribbageGame() {
  const difficulty = ref<Difficulty>('standard')
  const scores = reactive<ScoreBoard>({ player: 0, computer: 0 })
  const peggingPoints = reactive<ScoreBoard>({ player: 0, computer: 0 })
  const handPoints = reactive<ScoreBoard>({ player: 0, computer: 0 })
  const roundScores = reactive<RoundScores>({ playerHand: 0, computerHand: 0, crib: 0 })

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
  const lastGameLoser = ref<Player | null>(null)
  const isRestoring = ref(true)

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

  function cardImage(card: Card) {
    return (
      cardImages[`/src/assets/playing_cards/${card.suit}_${card.rank}.svg`] ??
      cardImages[`/src/assets/playing_cards/${card.suit}_${card.rank}.png`] ??
      ''
    )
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

  function onPlayerCardClick(card: Card) {
    if (phase.value === 'discard') {
      toggleDiscard(card)
      return
    }
    if (phase.value === 'pegging' && currentTurn.value === 'player') {
      playCard(card)
    }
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
      const temp = deckCopy[i]!
      deckCopy[i] = deckCopy[j]!
      deckCopy[j] = temp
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
    dealer.value = lastGameLoser.value ?? (Math.random() < 0.5 ? 'player' : 'computer')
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
        const picked = copy.splice(index, 1)[0]!
        choices.push(picked)
      }
      return choices
    }

    const remaining = [...deck.value]
    const cribSamples = difficulty.value === 'strong' ? 90 : 40
    let bestDiscards: Card[] = hand.slice(0, 2)
    let bestScore = -Infinity

    for (let i = 0; i < hand.length; i += 1) {
      for (let j = i + 1; j < hand.length; j += 1) {
        const first = hand[i]!
        const second = hand[j]!
        const discards = [first, second]
        const keep = hand.filter((card) => card.id !== first.id && card.id !== second.id)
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

  function playableCards(hand: Card[]) {
    return hand.filter((card) => pegCount.value + cardValue(card) <= 31)
  }

  function playableCardsFrom(hand: Card[], count: number) {
    return hand.filter((card) => count + cardValue(card) <= 31)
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
    const { points, messages, newCount } = scorePegPlay(pegStack.value, card, pegCount.value)
    pegStack.value.push(card)
    pegCount.value = newCount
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
      currentTurn.value = lastPlayedBy.value === 'player' ? 'computer' : 'player'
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
      const playerWon = scores.player >= targetScore
      lastGameLoser.value = playerWon ? 'computer' : 'player'
      message.value = playerWon ? 'You win the game!' : 'Computer wins the game!'
    } else {
      message.value = 'Round scored. Ready for the next deal.'
    }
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
      const { points } = scorePegPlay(pegStack.value, card, pegCount.value)
      const newCount = pegCount.value + cardValue(card)
      const newStack = [...pegStack.value, card]

      let opponentBest = 0
      if (difficulty.value === 'strong') {
        const opponentPlayable = playableCardsFrom(playerPegHand.value, newCount)
        for (const oppCard of opponentPlayable) {
          const oppScore = scorePegPlay(newStack, oppCard, newCount).points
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
    peggingLog.value = []
    if (phase.value === 'gameover') {
      newGame()
      return
    }
    dealer.value = dealer.value === 'player' ? 'computer' : 'player'
    startRound()
  }

  function buildState() {
    return {
      version: 1,
      difficulty: difficulty.value,
      scores: { ...scores },
      peggingPoints: { ...peggingPoints },
      handPoints: { ...handPoints },
      roundScores: { ...roundScores },
      dealer: dealer.value,
      phase: phase.value,
      message: message.value,
      deck: deck.value,
      playerHand: playerHand.value,
      computerHand: computerHand.value,
      playerDiscards: playerDiscards.value,
      computerDiscards: computerDiscards.value,
      crib: crib.value,
      starter: starter.value,
      playerPegHand: playerPegHand.value,
      computerPegHand: computerPegHand.value,
      selectedDiscards: selectedDiscards.value,
      pegCount: pegCount.value,
      pegStack: pegStack.value,
      peggingLog: peggingLog.value,
      currentTurn: currentTurn.value,
      lastPlayedBy: lastPlayedBy.value,
      lastPlayWas31: lastPlayWas31.value,
      playerGo: playerGo.value,
      computerGo: computerGo.value,
      lastGameLoser: lastGameLoser.value,
    }
  }

  function saveState(state: ReturnType<typeof buildState>) {
    if (isRestoring.value || typeof window === 'undefined') return
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
    } catch {
      // Ignore storage errors (quota, blocked, etc.)
    }
  }

  function restoreState(): boolean {
    if (typeof window === 'undefined') return false
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY)
      if (!raw) return false
      const parsed = JSON.parse(raw) as ReturnType<typeof buildState>
      if (!parsed || parsed.version !== 1) return false

      difficulty.value = parsed.difficulty
      scores.player = parsed.scores.player
      scores.computer = parsed.scores.computer
      peggingPoints.player = parsed.peggingPoints.player
      peggingPoints.computer = parsed.peggingPoints.computer
      handPoints.player = parsed.handPoints.player
      handPoints.computer = parsed.handPoints.computer
      roundScores.playerHand = parsed.roundScores.playerHand
      roundScores.computerHand = parsed.roundScores.computerHand
      roundScores.crib = parsed.roundScores.crib
      dealer.value = parsed.dealer
      phase.value = parsed.phase
      message.value = parsed.message
      deck.value = parsed.deck
      playerHand.value = parsed.playerHand
      computerHand.value = parsed.computerHand
      playerDiscards.value = parsed.playerDiscards
      computerDiscards.value = parsed.computerDiscards
      crib.value = parsed.crib
      starter.value = parsed.starter
      playerPegHand.value = parsed.playerPegHand
      computerPegHand.value = parsed.computerPegHand
      selectedDiscards.value = parsed.selectedDiscards
      pegCount.value = parsed.pegCount
      pegStack.value = parsed.pegStack
      peggingLog.value = parsed.peggingLog
      currentTurn.value = parsed.currentTurn
      lastPlayedBy.value = parsed.lastPlayedBy
      lastPlayWas31.value = parsed.lastPlayWas31
      playerGo.value = parsed.playerGo
      computerGo.value = parsed.computerGo
      lastGameLoser.value = parsed.lastGameLoser
      return true
    } catch {
      return false
    }
  }

  const restored = restoreState()
  if (!restored) {
    newGame()
  }
  isRestoring.value = false

  watch(buildState, saveState, { deep: true, immediate: true })

  return {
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
  }
}
