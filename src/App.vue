<script setup lang="ts">
import { ref } from 'vue'
import StartPage from './components/StartPage.vue'
import GamePage from './components/GamePage.vue'
import GameOverPage from './components/GameOverPage.vue'
import VictoryPage from './components/VictoryPage.vue'

type GameState = 'start' | 'playing' | 'gameover' | 'victory'

const gameState = ref<GameState>('start')
const finalScore = ref(0)
const finalLevel = ref(1)

const startGame = () => {
  gameState.value = 'playing'
}

const gameOver = (score: number, level: number) => {
  finalScore.value = score
  finalLevel.value = level
  gameState.value = 'gameover'
}

const victory = (score: number, level: number) => {
  finalScore.value = score
  finalLevel.value = level
  gameState.value = 'victory'
}

const restartGame = () => {
  gameState.value = 'start'
}
</script>

<template>
  <div class="game-container">
    <StartPage v-if="gameState === 'start'" @start="startGame" />
    <GamePage v-else-if="gameState === 'playing'" @gameover="gameOver" @victory="victory" />
    <GameOverPage v-else-if="gameState === 'gameover'" :score="finalScore" :level="finalLevel" @restart="restartGame" />
    <VictoryPage v-else-if="gameState === 'victory'" :score="finalScore" :level="finalLevel" @restart="restartGame" />
  </div>
</template>

<style scoped>
.game-container {
  width: 100vw;
  height: 100vh;
  overflow: hidden;
  background: linear-gradient(180deg, #87CEEB 0%, #E0F6FF 100%);
}
</style>
