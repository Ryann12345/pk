export type ObstacleType = 'barrier' | 'water' | 'trafficLight' | 'pedestrian' | 'dog' | 'billboard'

export type CollectibleType = 'coin' | 'foodBox'

export interface GameObject {
  x: number
  y: number
  width: number
  height: number
  lane: number
}

export interface Player extends GameObject {
  velocityY: number
  isJumping: boolean
  isCrouching: boolean
  life: number
  maxLife: number
  isInvincible: boolean
  invincibleTimer: number
}

export interface Obstacle extends GameObject {
  type: ObstacleType
  speed: number
  damage: number
}

export interface Collectible extends GameObject {
  type: CollectibleType
  value: number
  collected: boolean
}

export interface GameState {
  score: number
  level: number
  combo: number
  timeLeft: number
  gameSpeed: number
  isPlaying: boolean
  isPaused: boolean
  isCountdown: boolean
  countdownTime: number
}

export interface LevelConfig {
  targetScore: number
  gameSpeed: number
  obstacleFrequency: number
  collectibleFrequency: number
}
