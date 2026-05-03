import type { LevelConfig } from '../types/game'

export const CANVAS_WIDTH = 800
export const CANVAS_HEIGHT = 600
export const GROUND_Y = 480
export const LANE_COUNT = 3

export const PLAYER_WIDTH = 60
export const PLAYER_HEIGHT = 80
export const PLAYER_CROUCH_HEIGHT = 50
export const JUMP_FORCE = -15
export const GRAVITY = 0.6

export const OBSTACLE_TYPES = {
  barrier: { width: 50, height: 60, damage: 1, color: '#FF6B6B' },
  water: { width: 80, height: 30, damage: 0.5, color: '#4ECDC4' },
  trafficLight: { width: 40, height: 100, damage: 1, color: '#FFE66D' },
  pedestrian: { width: 40, height: 70, damage: 1, color: '#95E1D3' },
  dog: { width: 45, height: 35, damage: 0.5, color: '#F38181' },
  billboard: { width: 70, height: 90, damage: 0, color: '#AA96DA' }
}

export const COLLECTIBLE_TYPES = {
  coin: { width: 30, height: 30, value: 10 },
  foodBox: { width: 40, height: 40, value: 50 }
}

export const LEVEL_CONFIGS: LevelConfig[] = [
  { targetScore: 500, gameSpeed: 4, obstacleFrequency: 0.015, collectibleFrequency: 0.012 },
  { targetScore: 1500, gameSpeed: 5, obstacleFrequency: 0.02, collectibleFrequency: 0.015 },
  { targetScore: 3000, gameSpeed: 6, obstacleFrequency: 0.025, collectibleFrequency: 0.018 },
  { targetScore: 5000, gameSpeed: 7, obstacleFrequency: 0.03, collectibleFrequency: 0.02 },
  { targetScore: 10000, gameSpeed: 8, obstacleFrequency: 0.035, collectibleFrequency: 0.022 }
]

export const INITIAL_LIFE = 3
export const COUNTDOWN_TIME = 3
export const COMBO_BONUS_MULTIPLIER = 1.5
export const INVINCIBLE_DURATION = 120
