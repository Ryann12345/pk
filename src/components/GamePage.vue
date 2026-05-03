<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue'
import { GameEngine } from '../game/GameEngine'

const emit = defineEmits<{
  (e: 'gameover', score: number, level: number): void
  (e: 'victory', score: number, level: number): void
}>()

const canvasRef = ref<HTMLCanvasElement | null>(null)
let gameEngine: GameEngine | null = null

const score = ref(0)
const level = ref(1)
const combo = ref(0)
const lives = ref(3)
const isPaused = ref(false)

const keys = {
  ArrowLeft: false,
  ArrowRight: false,
  ArrowUp: false,
  ArrowDown: false
}

onMounted(() => {
  if (canvasRef.value) {
    gameEngine = new GameEngine(canvasRef.value)

    gameEngine.onScoreChange = () => {
      if (gameEngine) {
        score.value = gameEngine.gameState.score
        combo.value = gameEngine.gameState.combo
      }
    }

    gameEngine.onLifeChange = () => {
      if (gameEngine) {
        lives.value = gameEngine.player.life
      }
    }

    gameEngine.onLevelUp = () => {
      if (gameEngine) {
        level.value = gameEngine.gameState.level
      }
    }

    gameEngine.onGameOver = (finalScore: number, finalLevel: number) => {
      emit('gameover', finalScore, finalLevel)
    }

    gameEngine.onVictory = (finalScore: number, finalLevel: number) => {
      emit('victory', finalScore, finalLevel)
    }

    gameEngine.start()

    window.addEventListener('keydown', handleKeyDown)
    window.addEventListener('keyup', handleKeyUp)
  }
})

onUnmounted(() => {
  gameEngine?.destroy()
  window.removeEventListener('keydown', handleKeyDown)
  window.removeEventListener('keyup', handleKeyUp)
})

const handleKeyDown = (e: KeyboardEvent) => {
  if (!gameEngine) return

  if (e.key === 'Escape') {
    isPaused.value = !isPaused.value
    gameEngine.gameState.isPaused = isPaused.value
    return
  }

  if (isPaused.value) return

  switch (e.key) {
    case 'ArrowLeft':
      if (!keys.ArrowLeft) {
        keys.ArrowLeft = true
        gameEngine.moveLeft()
      }
      break
    case 'ArrowRight':
      if (!keys.ArrowRight) {
        keys.ArrowRight = true
        gameEngine.moveRight()
      }
      break
    case 'ArrowUp':
      if (!keys.ArrowUp) {
        keys.ArrowUp = true
        gameEngine.jump()
      }
      break
    case 'ArrowDown':
      if (!keys.ArrowDown) {
        keys.ArrowDown = true
        gameEngine.crouch(true)
      }
      break
  }
}

const handleKeyUp = (e: KeyboardEvent) => {
  if (!gameEngine) return

  switch (e.key) {
    case 'ArrowLeft':
      keys.ArrowLeft = false
      break
    case 'ArrowRight':
      keys.ArrowRight = false
      break
    case 'ArrowUp':
      keys.ArrowUp = false
      break
    case 'ArrowDown':
      keys.ArrowDown = false
      gameEngine.crouch(false)
      break
  }
}

const handleMobileControl = (action: 'left' | 'right' | 'jump' | 'crouch', isStart: boolean) => {
  if (!gameEngine || isPaused.value) return

  switch (action) {
    case 'left':
      if (isStart) gameEngine.moveLeft()
      break
    case 'right':
      if (isStart) gameEngine.moveRight()
      break
    case 'jump':
      if (isStart) gameEngine.jump()
      break
    case 'crouch':
      gameEngine.crouch(isStart)
      break
  }
}
</script>

<template>
  <div class="game-page">
    <div class="game-ui">
      <div class="ui-left">
        <div class="ui-item">
          <span class="ui-icon">💰</span>
          <span class="ui-value">{{ score }}</span>
        </div>
        <div class="ui-item">
          <span class="ui-icon">⭐</span>
          <span class="ui-value">关卡 {{ level }}</span>
        </div>
      </div>

      <div class="ui-right">
        <div class="ui-item">
          <span class="ui-icon">❤️</span>
          <span class="ui-value">{{ lives }}</span>
        </div>
        <div class="ui-item" v-if="combo > 1">
          <span class="combo-badge">{{ combo }}x 连击!</span>
        </div>
      </div>
    </div>

    <div class="canvas-container">
      <canvas ref="canvasRef" class="game-canvas"></canvas>
    </div>

    <div class="mobile-controls">
      <div class="control-group left">
        <button
          class="control-btn"
          @touchstart.prevent="handleMobileControl('left', true)"
          @mousedown.prevent="handleMobileControl('left', true)"
        >
          ←
        </button>
        <button
          class="control-btn"
          @touchstart.prevent="handleMobileControl('right', true)"
          @mousedown.prevent="handleMobileControl('right', true)"
        >
          →
        </button>
      </div>

      <div class="control-group right">
        <button
          class="control-btn jump"
          @touchstart.prevent="handleMobileControl('jump', true)"
          @mousedown.prevent="handleMobileControl('jump', true)"
        >
          ↑
        </button>
        <button
          class="control-btn crouch"
          @touchstart.prevent="handleMobileControl('crouch', true)"
          @touchend.prevent="handleMobileControl('crouch', false)"
          @mousedown.prevent="handleMobileControl('crouch', true)"
          @mouseup.prevent="handleMobileControl('crouch', false)"
        >
          ↓
        </button>
      </div>
    </div>

    <div v-if="isPaused" class="pause-overlay">
      <div class="pause-content">
        <h2 class="pause-title">游戏暂停</h2>
        <button class="resume-btn" @click="() => { isPaused = false; if (gameEngine) gameEngine.gameState.isPaused = false; }">
          继续游戏
        </button>
      </div>
    </div>
  </div>
</template>

<style scoped>
.game-page {
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  background: linear-gradient(180deg, #87CEEB 0%, #E0F6FF 100%);
  position: relative;
}

.game-ui {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  padding: 15px 20px;
  z-index: 10;
}

.ui-left,
.ui-right {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.ui-item {
  display: flex;
  align-items: center;
  gap: 8px;
  background: rgba(255, 255, 255, 0.95);
  padding: 10px 20px;
  border-radius: 25px;
  box-shadow: 0 4px 15px rgba(0, 0, 0, 0.1);
}

.ui-icon {
  font-size: 24px;
}

.ui-value {
  font-size: 20px;
  font-weight: bold;
  color: #555555;
}

.combo-badge {
  background: linear-gradient(145deg, #FF9F43, #FF6B6B);
  color: #FFFFFF;
  font-weight: bold;
  font-size: 18px;
  padding: 8px 20px;
  border-radius: 20px;
  animation: pulse 0.5s ease-in-out infinite;
}

@keyframes pulse {
  0%, 100% {
    transform: scale(1);
  }
  50% {
    transform: scale(1.05);
  }
}

.canvas-container {
  flex: 1;
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 80px 20px 200px;
}

.game-canvas {
  max-width: 100%;
  max-height: 100%;
  border-radius: 15px;
  box-shadow: 0 10px 40px rgba(0, 0, 0, 0.2);
}

.mobile-controls {
  position: absolute;
  bottom: 30px;
  left: 0;
  right: 0;
  display: flex;
  justify-content: space-between;
  padding: 0 30px;
  z-index: 10;
}

.control-group {
  display: flex;
  gap: 15px;
}

.control-group.left {
  justify-content: flex-start;
}

.control-group.right {
  justify-content: flex-end;
}

.control-btn {
  width: 70px;
  height: 70px;
  border: none;
  border-radius: 50%;
  background: linear-gradient(145deg, rgba(255, 255, 255, 0.95), rgba(230, 230, 230, 0.95));
  font-size: 30px;
  font-weight: bold;
  color: #555555;
  cursor: pointer;
  box-shadow:
    0 4px 0 rgba(180, 180, 180, 0.5),
    0 8px 20px rgba(0, 0, 0, 0.15);
  transition: all 0.1s ease;
  display: flex;
  align-items: center;
  justify-content: center;
  user-select: none;
  -webkit-user-select: none;
  touch-action: manipulation;
}

.control-btn:hover {
  transform: translateY(-2px);
}

.control-btn:active {
  transform: translateY(3px);
  box-shadow:
    0 1px 0 rgba(180, 180, 180, 0.5),
    0 3px 10px rgba(0, 0, 0, 0.15);
}

.control-btn.jump {
  background: linear-gradient(145deg, #4ECDC4, #44B7AF);
  color: #FFFFFF;
  box-shadow:
    0 4px 0 #3DA99E,
    0 8px 20px rgba(78, 205, 196, 0.4);
}

.control-btn.jump:active {
  box-shadow:
    0 1px 0 #3DA99E,
    0 3px 10px rgba(78, 205, 196, 0.3);
}

.control-btn.crouch {
  background: linear-gradient(145deg, #FF9F43, #F39C12);
  color: #FFFFFF;
  box-shadow:
    0 4px 0 #E67E22,
    0 8px 20px rgba(255, 159, 67, 0.4);
}

.control-btn.crouch:active {
  box-shadow:
    0 1px 0 #E67E22,
    0 3px 10px rgba(255, 159, 67, 0.3);
}

.pause-overlay {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.6);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 100;
}

.pause-content {
  background: #FFFFFF;
  padding: 40px 60px;
  border-radius: 30px;
  text-align: center;
  box-shadow: 0 10px 50px rgba(0, 0, 0, 0.3);
}

.pause-title {
  font-size: 36px;
  font-weight: bold;
  color: #555555;
  margin: 0 0 30px 0;
}

.resume-btn {
  padding: 15px 50px;
  font-size: 22px;
  font-weight: bold;
  color: #FFFFFF;
  background: linear-gradient(145deg, #4ECDC4, #44B7AF);
  border: none;
  border-radius: 30px;
  cursor: pointer;
  box-shadow:
    0 5px 0 #3DA99E,
    0 8px 20px rgba(78, 205, 196, 0.4);
  transition: all 0.1s ease;
}

.resume-btn:hover {
  transform: translateY(-2px);
}

.resume-btn:active {
  transform: translateY(2px);
  box-shadow:
    0 3px 0 #3DA99E,
    0 5px 15px rgba(78, 205, 196, 0.3);
}
</style>
