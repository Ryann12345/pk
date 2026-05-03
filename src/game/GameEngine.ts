import { ref, reactive, type Ref } from 'vue'
import type { Player, Obstacle, Collectible, GameState, LevelConfig } from '../types/game'
import {
  CANVAS_WIDTH,
  CANVAS_HEIGHT,
  GROUND_Y,
  LANE_COUNT,
  PLAYER_WIDTH,
  PLAYER_HEIGHT,
  PLAYER_CROUCH_HEIGHT,
  JUMP_FORCE,
  GRAVITY,
  OBSTACLE_TYPES,
  COLLECTIBLE_TYPES,
  LEVEL_CONFIGS,
  INITIAL_LIFE,
  COUNTDOWN_TIME,
  COMBO_BONUS_MULTIPLIER,
  INVINCIBLE_DURATION
} from './constants'
import { getLaneX, checkCollision, getRandomLane, randomInt } from './utils'

type ObstacleType = keyof typeof OBSTACLE_TYPES
type CollectibleType = keyof typeof COLLECTIBLE_TYPES

export class GameEngine {
  private canvas: HTMLCanvasElement
  private ctx: CanvasRenderingContext2D
  private animationId: number = 0
  private lastTime: number = 0

  public gameState: GameState
  public player: Player
  public obstacles: Obstacle[] = []
  public collectibles: Collectible[] = []

  public onGameOver: ((score: number, level: number) => void) | null = null
  public onVictory: ((score: number, level: number) => void) | null = null
  public onScoreChange: (() => void) | null = null
  public onLifeChange: (() => void) | null = null
  public onLevelUp: (() => void) | null = null

  private bgOffset: number = 0
  private particles: Array<{ x: number; y: number; vx: number; vy: number; life: number; color: string; size: number }> = []

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas
    this.ctx = canvas.getContext('2d')!
    this.canvas.width = CANVAS_WIDTH
    this.canvas.height = CANVAS_HEIGHT

    this.gameState = reactive<GameState>({
      score: 0,
      level: 1,
      combo: 0,
      timeLeft: 0,
      gameSpeed: 4,
      isPlaying: false,
      isPaused: false,
      isCountdown: false,
      countdownTime: COUNTDOWN_TIME
    })

    this.player = reactive<Player>({
      x: getLaneX(1) - PLAYER_WIDTH / 2,
      y: GROUND_Y - PLAYER_HEIGHT,
      width: PLAYER_WIDTH,
      height: PLAYER_HEIGHT,
      lane: 1,
      velocityY: 0,
      isJumping: false,
      isCrouching: false,
      life: INITIAL_LIFE,
      maxLife: INITIAL_LIFE,
      isInvincible: false,
      invincibleTimer: 0
    })
  }

  private getCurrentLevelConfig(): LevelConfig {
    const index = Math.min(this.gameState.level - 1, LEVEL_CONFIGS.length - 1)
    return LEVEL_CONFIGS[index]
  }

  start(): void {
    this.resetGame()
    this.gameState.isCountdown = true
    this.gameState.countdownTime = COUNTDOWN_TIME
    this.lastTime = performance.now()
    this.gameLoop()

    const countdownInterval = setInterval(() => {
      this.gameState.countdownTime--
      if (this.gameState.countdownTime <= 0) {
        clearInterval(countdownInterval)
        this.gameState.isCountdown = false
        this.gameState.isPlaying = true
      }
    }, 1000)
  }

  private resetGame(): void {
    this.gameState.score = 0
    this.gameState.level = 1
    this.gameState.combo = 0
    this.gameState.gameSpeed = LEVEL_CONFIGS[0].gameSpeed
    this.gameState.isPlaying = false
    this.gameState.isPaused = false

    this.player.x = getLaneX(1) - PLAYER_WIDTH / 2
    this.player.y = GROUND_Y - PLAYER_HEIGHT
    this.player.lane = 1
    this.player.velocityY = 0
    this.player.isJumping = false
    this.player.isCrouching = false
    this.player.life = INITIAL_LIFE
    this.player.maxLife = INITIAL_LIFE
    this.player.isInvincible = false
    this.player.invincibleTimer = 0
    this.player.height = PLAYER_HEIGHT

    this.obstacles = []
    this.collectibles = []
    this.particles = []
  }

  private gameLoop(): void {
    const currentTime = performance.now()
    const deltaTime = (currentTime - this.lastTime) / 16.67
    this.lastTime = currentTime

    this.update(deltaTime)
    this.render()

    this.animationId = requestAnimationFrame(() => this.gameLoop())
  }

  private update(deltaTime: number): void {
    if (!this.gameState.isPlaying || this.gameState.isPaused) return

    this.bgOffset += this.gameState.gameSpeed * deltaTime
    this.updatePlayer(deltaTime)
    this.spawnObjects()
    this.updateObstacles(deltaTime)
    this.updateCollectibles(deltaTime)
    this.updateParticles(deltaTime)
    this.checkCollisions()
    this.checkLevelUp()
  }

  private updatePlayer(deltaTime: number): void {
    if (this.player.isJumping) {
      this.player.velocityY += GRAVITY * deltaTime
      this.player.y += this.player.velocityY * deltaTime

      const targetHeight = this.player.isCrouching ? PLAYER_CROUCH_HEIGHT : PLAYER_HEIGHT
      const groundY = GROUND_Y - targetHeight

      if (this.player.y >= groundY) {
        this.player.y = groundY
        this.player.velocityY = 0
        this.player.isJumping = false
      }
    }

    if (this.player.isInvincible) {
      this.player.invincibleTimer -= deltaTime
      if (this.player.invincibleTimer <= 0) {
        this.player.isInvincible = false
        this.player.invincibleTimer = 0
      }
    }

    this.player.x = getLaneX(this.player.lane) - this.player.width / 2
  }

  private spawnObjects(): void {
    const config = this.getCurrentLevelConfig()

    if (Math.random() < config.obstacleFrequency) {
      this.spawnObstacle()
    }

    if (Math.random() < config.collectibleFrequency) {
      this.spawnCollectible()
    }
  }

  private spawnObstacle(): void {
    const types = Object.keys(OBSTACLE_TYPES) as ObstacleType[]
    const type = types[Math.floor(Math.random() * types.length)]
    const config = OBSTACLE_TYPES[type]
    const lane = getRandomLane()

    const obstacle: Obstacle = {
      x: getLaneX(lane) - config.width / 2,
      y: -config.height,
      width: config.width,
      height: config.height,
      lane,
      type,
      speed: this.gameState.gameSpeed,
      damage: config.damage
    }

    this.obstacles.push(obstacle)
  }

  private spawnCollectible(): void {
    const types = Object.keys(COLLECTIBLE_TYPES) as CollectibleType[]
    const type = types[Math.floor(Math.random() * types.length)]
    const config = COLLECTIBLE_TYPES[type]
    const lane = getRandomLane()

    const collectible: Collectible = {
      x: getLaneX(lane) - config.width / 2,
      y: -config.height,
      width: config.width,
      height: config.height,
      lane,
      type,
      value: config.value,
      collected: false
    }

    this.collectibles.push(collectible)
  }

  private updateObstacles(deltaTime: number): void {
    for (let i = this.obstacles.length - 1; i >= 0; i--) {
      const obstacle = this.obstacles[i]
      obstacle.y += obstacle.speed * deltaTime

      if (obstacle.y > CANVAS_HEIGHT) {
        this.obstacles.splice(i, 1)
      }
    }
  }

  private updateCollectibles(deltaTime: number): void {
    for (let i = this.collectibles.length - 1; i >= 0; i--) {
      const collectible = this.collectibles[i]
      collectible.y += this.gameState.gameSpeed * deltaTime

      if (collectible.y > CANVAS_HEIGHT || collectible.collected) {
        this.collectibles.splice(i, 1)
      }
    }
  }

  private updateParticles(deltaTime: number): void {
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i]
      p.x += p.vx * deltaTime
      p.y += p.vy * deltaTime
      p.life -= deltaTime

      if (p.life <= 0) {
        this.particles.splice(i, 1)
      }
    }
  }

  private checkCollisions(): void {
    for (const obstacle of this.obstacles) {
      if (!this.player.isInvincible && checkCollision(this.player, obstacle)) {
        this.handleObstacleCollision(obstacle)
      }
    }

    for (const collectible of this.collectibles) {
      if (!collectible.collected && checkCollision(this.player, collectible)) {
        this.handleCollectibleCollision(collectible)
      }
    }
  }

  private handleObstacleCollision(obstacle: Obstacle): void {
    if (obstacle.damage > 0) {
      this.player.life -= obstacle.damage
      this.player.isInvincible = true
      this.player.invincibleTimer = INVINCIBLE_DURATION
      this.gameState.combo = 0
      this.onLifeChange?.()

      this.createParticles(
        this.player.x + this.player.width / 2,
        this.player.y + this.player.height / 2,
        '#FF6B6B',
        10
      )

      if (this.player.life <= 0) {
        this.gameOver()
      }
    }
  }

  private handleCollectibleCollision(collectible: Collectible): void {
    collectible.collected = true
    this.gameState.combo++

    const comboBonus = this.gameState.combo > 1 ? COMBO_BONUS_MULTIPLIER : 1
    const points = Math.floor(collectible.value * comboBonus)
    this.gameState.score += points

    const color = collectible.type === 'coin' ? '#FFD700' : '#FF9F43'
    this.createParticles(
      collectible.x + collectible.width / 2,
      collectible.y + collectible.height / 2,
      color,
      8
    )

    this.onScoreChange?.()
  }

  private createParticles(x: number, y: number, color: string, count: number): void {
    for (let i = 0; i < count; i++) {
      this.particles.push({
        x,
        y,
        vx: (Math.random() - 0.5) * 8,
        vy: (Math.random() - 0.5) * 8 - 3,
        life: 30 + Math.random() * 20,
        color,
        size: 3 + Math.random() * 4
      })
    }
  }

  private checkLevelUp(): void {
    const config = this.getCurrentLevelConfig()
    if (this.gameState.score >= config.targetScore) {
      if (this.gameState.level >= LEVEL_CONFIGS.length) {
        this.victory()
      } else {
        this.gameState.level++
        this.gameState.gameSpeed = this.getCurrentLevelConfig().gameSpeed
        this.onLevelUp?.()
      }
    }
  }

  private gameOver(): void {
    this.gameState.isPlaying = false
    cancelAnimationFrame(this.animationId)
    this.onGameOver?.(this.gameState.score, this.gameState.level)
  }

  private victory(): void {
    this.gameState.isPlaying = false
    cancelAnimationFrame(this.animationId)
    this.onVictory?.(this.gameState.score, this.gameState.level)
  }

  moveLeft(): void {
    if (this.player.lane > 0) {
      this.player.lane--
    }
  }

  moveRight(): void {
    if (this.player.lane < LANE_COUNT - 1) {
      this.player.lane++
    }
  }

  jump(): void {
    if (!this.player.isJumping) {
      this.player.isJumping = true
      this.player.velocityY = JUMP_FORCE
    }
  }

  crouch(active: boolean): void {
    this.player.isCrouching = active
    this.player.height = active ? PLAYER_CROUCH_HEIGHT : PLAYER_HEIGHT

    if (!this.player.isJumping) {
      this.player.y = GROUND_Y - this.player.height
    }
  }

  private render(): void {
    const ctx = this.ctx

    ctx.fillStyle = '#87CEEB'
    ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT)

    this.drawBackground()
    this.drawRoad()
    this.drawLaneLines()
    this.drawObstacles()
    this.drawCollectibles()
    this.drawPlayer()
    this.drawParticles()

    if (this.gameState.isCountdown) {
      this.drawCountdown()
    }
  }

  private drawBackground(): void {
    const ctx = this.ctx

    ctx.fillStyle = '#98D8AA'
    ctx.fillRect(0, 0, 80, CANVAS_HEIGHT)
    ctx.fillRect(CANVAS_WIDTH - 80, 0, 80, CANVAS_HEIGHT)

    ctx.fillStyle = '#95D1CC'
    for (let i = 0; i < 5; i++) {
      const treeX = 20 + Math.sin(i * 2) * 10
      const treeY = ((i * 150 + this.bgOffset * 0.3) % (CANVAS_HEIGHT + 100)) - 50
      this.drawTree(ctx, treeX, treeY)
    }

    for (let i = 0; i < 5; i++) {
      const treeX = CANVAS_WIDTH - 60 + Math.sin(i * 2 + 1) * 10
      const treeY = ((i * 150 + 50 + this.bgOffset * 0.3) % (CANVAS_HEIGHT + 100)) - 50
      this.drawTree(ctx, treeX, treeY)
    }

    ctx.fillStyle = '#FFFFFF'
    for (let i = 0; i < 3; i++) {
      const cloudX = 100 + i * 250
      const cloudY = 50 + i * 30
      this.drawCloud(ctx, cloudX, cloudY)
    }
  }

  private drawTree(ctx: CanvasRenderingContext2D, x: number, y: number): void {
    ctx.fillStyle = '#8B4513'
    ctx.fillRect(x + 10, y + 40, 20, 30)

    ctx.fillStyle = '#4CAF50'
    ctx.beginPath()
    ctx.arc(x + 20, y + 20, 30, 0, Math.PI * 2)
    ctx.fill()

    ctx.fillStyle = '#66BB6A'
    ctx.beginPath()
    ctx.arc(x + 10, y + 30, 20, 0, Math.PI * 2)
    ctx.fill()

    ctx.beginPath()
    ctx.arc(x + 30, y + 25, 18, 0, Math.PI * 2)
    ctx.fill()
  }

  private drawCloud(ctx: CanvasRenderingContext2D, x: number, y: number): void {
    ctx.beginPath()
    ctx.arc(x, y, 25, 0, Math.PI * 2)
    ctx.arc(x + 30, y - 10, 30, 0, Math.PI * 2)
    ctx.arc(x + 60, y, 25, 0, Math.PI * 2)
    ctx.arc(x + 30, y + 10, 20, 0, Math.PI * 2)
    ctx.fill()
  }

  private drawRoad(): void {
    const ctx = this.ctx

    ctx.fillStyle = '#555555'
    ctx.fillRect(80, 0, CANVAS_WIDTH - 160, CANVAS_HEIGHT)

    ctx.fillStyle = '#777777'
    ctx.fillRect(80, 0, 10, CANVAS_HEIGHT)
    ctx.fillRect(CANVAS_WIDTH - 90, 0, 10, CANVAS_HEIGHT)
  }

  private drawLaneLines(): void {
    const ctx = this.ctx
    ctx.fillStyle = '#FFFFFF'

    const laneWidth = (CANVAS_WIDTH - 160) / LANE_COUNT

    for (let lane = 1; lane < LANE_COUNT; lane++) {
      const x = 80 + laneWidth * lane

      for (let i = 0; i < 15; i++) {
        const y = ((i * 60 + this.bgOffset) % (CANVAS_HEIGHT + 60)) - 30
        ctx.fillRect(x - 3, y, 6, 30)
      }
    }
  }

  private drawPlayer(): void {
    const ctx = this.ctx
    const { x, y, width, height, isCrouching, isInvincible, invincibleTimer } = this.player

    if (isInvincible) {
      const blinkRate = Math.floor(invincibleTimer / 8) % 2
      if (blinkRate === 0) {
        ctx.globalAlpha = 0.3
      }
    }

    ctx.fillStyle = '#FF6B6B'
    ctx.beginPath()
    ctx.roundRect(x + 5, y + (isCrouching ? 10 : 30), width - 10, height - (isCrouching ? 15 : 40), 8)
    ctx.fill()

    ctx.fillStyle = '#FFFFFF'
    ctx.fillRect(x + 12, y + (isCrouching ? 15 : 35), width - 24, 12)

    ctx.fillStyle = '#FF9F43'
    ctx.beginPath()
    ctx.roundRect(x + 15, y - 5, width - 30, 25, 5)
    ctx.fill()

    ctx.fillStyle = '#FFFFFF'
    ctx.beginPath()
    ctx.arc(x + width / 2 - 10, y + 8, 5, 0, Math.PI * 2)
    ctx.arc(x + width / 2 + 10, y + 8, 5, 0, Math.PI * 2)
    ctx.fill()

    ctx.fillStyle = '#333333'
    ctx.beginPath()
    ctx.arc(x + width / 2 - 10, y + 8, 2, 0, Math.PI * 2)
    ctx.arc(x + width / 2 + 10, y + 8, 2, 0, Math.PI * 2)
    ctx.fill()

    if (!isCrouching) {
      ctx.fillStyle = '#87CEEB'
      ctx.beginPath()
      ctx.roundRect(x + 10, y + 15, width - 20, 18, 4)
      ctx.fill()

      ctx.strokeStyle = '#555555'
      ctx.lineWidth = 1
      ctx.strokeRect(x + 12, y + 17, width - 24, 14)
    }

    ctx.fillStyle = '#333333'
    ctx.beginPath()
    ctx.arc(x + 12, y + height - 8, 10, 0, Math.PI * 2)
    ctx.fill()
    ctx.beginPath()
    ctx.arc(x + width - 12, y + height - 8, 10, 0, Math.PI * 2)
    ctx.fill()

    ctx.fillStyle = '#666666'
    ctx.beginPath()
    ctx.arc(x + 12, y + height - 8, 5, 0, Math.PI * 2)
    ctx.fill()
    ctx.beginPath()
    ctx.arc(x + width - 12, y + height - 8, 5, 0, Math.PI * 2)
    ctx.fill()

    ctx.fillStyle = '#FFD700'
    ctx.beginPath()
    ctx.roundRect(x + 18, y + (isCrouching ? 35 : 55), 8, 8, 2)
    ctx.fill()

    ctx.globalAlpha = 1
  }

  private drawObstacles(): void {
    const ctx = this.ctx

    for (const obstacle of this.obstacles) {
      const { x, y, width, height, type } = obstacle
      const config = OBSTACLE_TYPES[type]

      switch (type) {
        case 'barrier':
          this.drawBarrier(ctx, x, y, width, height, config.color)
          break
        case 'water':
          this.drawWater(ctx, x, y, width, height, config.color)
          break
        case 'trafficLight':
          this.drawTrafficLight(ctx, x, y, width, height)
          break
        case 'pedestrian':
          this.drawPedestrian(ctx, x, y, width, height)
          break
        case 'dog':
          this.drawDog(ctx, x, y, width, height, config.color)
          break
        case 'billboard':
          this.drawBillboard(ctx, x, y, width, height, config.color)
          break
      }
    }
  }

  private drawBarrier(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    width: number,
    height: number,
    color: string
  ): void {
    ctx.fillStyle = color
    ctx.beginPath()
    ctx.roundRect(x, y, width, height, 5)
    ctx.fill()

    ctx.fillStyle = '#FFFFFF'
    for (let i = 0; i < 3; i++) {
      ctx.beginPath()
      ctx.roundRect(x + 5, y + 5 + i * 20, width - 10, 8, 2)
      ctx.fill()
    }

    ctx.fillStyle = '#333333'
    ctx.beginPath()
    ctx.arc(x + 8, y + height + 3, 6, 0, Math.PI * 2)
    ctx.fill()
    ctx.beginPath()
    ctx.arc(x + width - 8, y + height + 3, 6, 0, Math.PI * 2)
    ctx.fill()
  }

  private drawWater(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    width: number,
    height: number,
    color: string
  ): void {
    ctx.fillStyle = 'rgba(78, 205, 196, 0.6)'
    ctx.beginPath()
    ctx.ellipse(x + width / 2, y + height / 2, width / 2, height / 2, 0, 0, Math.PI * 2)
    ctx.fill()

    ctx.strokeStyle = 'rgba(78, 205, 196, 0.8)'
    ctx.lineWidth = 2
    for (let i = 0; i < 3; i++) {
      ctx.beginPath()
      ctx.ellipse(x + width / 2, y + height / 2, width / 3 - i * 8, height / 3 - i * 4, 0, 0, Math.PI * 2)
      ctx.stroke()
    }
  }

  private drawTrafficLight(ctx: CanvasRenderingContext2D, x: number, y: number, width: number, height: number): void {
    ctx.fillStyle = '#555555'
    ctx.beginPath()
    ctx.roundRect(x, y, width, height, 5)
    ctx.fill()

    ctx.fillStyle = '#FF0000'
    ctx.beginPath()
    ctx.arc(x + width / 2, y + 20, 12, 0, Math.PI * 2)
    ctx.fill()

    ctx.fillStyle = '#FFD700'
    ctx.beginPath()
    ctx.arc(x + width / 2, y + 50, 12, 0, Math.PI * 2)
    ctx.fill()

    ctx.fillStyle = '#00FF00'
    ctx.beginPath()
    ctx.arc(x + width / 2, y + 80, 12, 0, Math.PI * 2)
    ctx.fill()

    ctx.fillStyle = '#333333'
    ctx.fillRect(x + width / 2 - 3, y + height, 6, 15)
  }

  private drawPedestrian(ctx: CanvasRenderingContext2D, x: number, y: number, width: number, height: number): void {
    ctx.fillStyle = '#FFB6C1'
    ctx.beginPath()
    ctx.arc(x + width / 2, y + 12, 12, 0, Math.PI * 2)
    ctx.fill()

    ctx.fillStyle = '#87CEEB'
    ctx.beginPath()
    ctx.roundRect(x + 5, y + 24, width - 10, 30, 5)
    ctx.fill()

    ctx.fillStyle = '#4169E1'
    ctx.fillRect(x + 8, y + 54, 8, 16)
    ctx.fillRect(x + width - 16, y + 54, 8, 16)

    ctx.fillStyle = '#333333'
    ctx.beginPath()
    ctx.arc(x + width / 2 - 5, y + 10, 2, 0, Math.PI * 2)
    ctx.arc(x + width / 2 + 5, y + 10, 2, 0, Math.PI * 2)
    ctx.fill()

    ctx.beginPath()
    ctx.arc(x + width / 2, y + 15, 3, 0, Math.PI)
    ctx.stroke()
  }

  private drawDog(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    width: number,
    height: number,
    color: string
  ): void {
    ctx.fillStyle = color
    ctx.beginPath()
    ctx.roundRect(x + 5, y + 10, width - 15, height - 15, 8)
    ctx.fill()

    ctx.beginPath()
    ctx.arc(x + width - 8, y + 8, 12, 0, Math.PI * 2)
    ctx.fill()

    ctx.beginPath()
    ctx.ellipse(x + width - 18, y - 2, 6, 10, -0.3, 0, Math.PI * 2)
    ctx.fill()

    ctx.beginPath()
    ctx.ellipse(x + width - 3, y, 5, 9, 0.3, 0, Math.PI * 2)
    ctx.fill()

    ctx.fillStyle = '#333333'
    ctx.beginPath()
    ctx.arc(x + width - 3, y + 6, 3, 0, Math.PI * 2)
    ctx.fill()

    ctx.fillStyle = '#000000'
    ctx.beginPath()
    ctx.arc(x + width - 12, y + 4, 2, 0, Math.PI * 2)
    ctx.arc(x + width - 4, y + 4, 2, 0, Math.PI * 2)
    ctx.fill()

    ctx.fillStyle = color
    ctx.beginPath()
    ctx.ellipse(x, y + 8, 8, 5, 0.2, 0, Math.PI * 2)
    ctx.fill()
  }

  private drawBillboard(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    width: number,
    height: number,
    color: string
  ): void {
    ctx.fillStyle = '#8B4513'
    ctx.fillRect(x + width / 2 - 4, y + height - 15, 8, 20)

    ctx.fillStyle = color
    ctx.beginPath()
    ctx.roundRect(x, y, width, height - 15, 8)
    ctx.fill()

    ctx.fillStyle = '#FFFFFF'
    ctx.beginPath()
    ctx.roundRect(x + 5, y + 5, width - 10, height - 25, 5)
    ctx.fill()

    ctx.fillStyle = '#FF6B6B'
    ctx.font = 'bold 12px sans-serif'
    ctx.textAlign = 'center'
    ctx.fillText('美食', x + width / 2, y + 25)
    ctx.fillText('特惠', x + width / 2, y + 40)

    ctx.fillStyle = '#FFD700'
    ctx.font = '10px sans-serif'
    ctx.fillText('满20减5', x + width / 2, y + 55)
  }

  private drawCollectibles(): void {
    const ctx = this.ctx

    for (const collectible of this.collectibles) {
      const { x, y, width, height, type, collected } = collectible

      if (collected) continue

      if (type === 'coin') {
        ctx.fillStyle = '#FFD700'
        ctx.beginPath()
        ctx.arc(x + width / 2, y + height / 2, width / 2, 0, Math.PI * 2)
        ctx.fill()

        ctx.fillStyle = '#FFA500'
        ctx.beginPath()
        ctx.arc(x + width / 2, y + height / 2, width / 3, 0, Math.PI * 2)
        ctx.fill()

        ctx.fillStyle = '#FFD700'
        ctx.font = 'bold 14px sans-serif'
        ctx.textAlign = 'center'
        ctx.textBaseline = 'middle'
        ctx.fillText('$', x + width / 2, y + height / 2)
      } else if (type === 'foodBox') {
        ctx.fillStyle = '#FF9F43'
        ctx.beginPath()
        ctx.roundRect(x, y, width, height, 5)
        ctx.fill()

        ctx.strokeStyle = '#FFFFFF'
        ctx.lineWidth = 2
        ctx.beginPath()
        ctx.moveTo(x + width / 2, y + 5)
        ctx.lineTo(x + width / 2, y + height - 5)
        ctx.stroke()
        ctx.beginPath()
        ctx.moveTo(x + 5, y + height / 2)
        ctx.lineTo(x + width - 5, y + height / 2)
        ctx.stroke()

        ctx.fillStyle = '#FFFFFF'
        ctx.font = 'bold 10px sans-serif'
        ctx.textAlign = 'center'
        ctx.fillText('餐', x + width / 2, y + 12)
      }
    }
  }

  private drawParticles(): void {
    const ctx = this.ctx

    for (const particle of this.particles) {
      ctx.globalAlpha = particle.life / 50
      ctx.fillStyle = particle.color
      ctx.beginPath()
      ctx.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2)
      ctx.fill()
    }

    ctx.globalAlpha = 1
  }

  private drawCountdown(): void {
    const ctx = this.ctx

    ctx.fillStyle = 'rgba(0, 0, 0, 0.5)'
    ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT)

    ctx.fillStyle = '#FFFFFF'
    ctx.font = 'bold 120px sans-serif'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText(this.gameState.countdownTime.toString(), CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2)

    ctx.font = 'bold 30px sans-serif'
    ctx.fillText('准备好了吗？', CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2 + 80)
  }

  destroy(): void {
    cancelAnimationFrame(this.animationId)
  }
}
