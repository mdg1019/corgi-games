import type { Card } from '@/cribbage/types/cribbage'

export function cardValue(card: Card) {
  return card.rank > 10 ? 10 : card.rank
}

export function scorePegPlay(stack: Card[], newCard: Card, currentCount: number) {
  const newCount = currentCount + cardValue(newCard)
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
    const compare = tempStack[i]
    if (!compare) continue
    if (compare.rank === newCard.rank) {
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
      const current = ranks[i]!
      const prev = ranks[i - 1]!
      if (current !== prev + 1) {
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

  return { points, messages, newCount }
}

export function scoreHand(hand: Card[], starterCard: Card, isCrib: boolean) {
  const cards = [...hand, starterCard]
  let points = 0

  const values = cards.map(cardValue)
  const combos = 1 << values.length
  for (let mask = 1; mask < combos; mask += 1) {
    let sum = 0
    for (let i = 0; i < values.length; i += 1) {
      if (mask & (1 << i)) sum += values[i]!
    }
    if (sum === 15) points += 2
  }

  const rankCounts: Record<number, number> = {}
  for (const card of cards) {
    rankCounts[card.rank] = (rankCounts[card.rank] ?? 0) + 1
  }

  for (const count of Object.values(rankCounts)) {
    if (count >= 2) {
      points += count * (count - 1)
    }
  }

  const runScore = scoreRuns(rankCounts)
  points += runScore

  const suitsInHand = hand.map((card) => card.suit)
  const baseSuit = suitsInHand[0]
  const allSameSuit = baseSuit ? suitsInHand.every((suit) => suit === baseSuit) : false
  if (baseSuit && allSameSuit) {
    if (starterCard.suit === baseSuit) {
      points += 5
    } else if (!isCrib) {
      points += 4
    }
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
      multiplicity *= rankCounts[rank]!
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
