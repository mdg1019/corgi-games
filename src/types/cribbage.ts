export type Suit = 'heart' | 'diamond' | 'club' | 'spade'

export type Card = {
  id: string
  suit: Suit
  rank: number
}

export type Player = 'player' | 'computer'
export type Difficulty = 'casual' | 'standard' | 'strong'

export type ScoreBoard = {
  player: number
  computer: number
}

export type RoundScores = {
  playerHand: number
  computerHand: number
  crib: number
}
