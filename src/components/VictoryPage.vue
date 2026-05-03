<script setup lang="ts">
import { computed } from 'vue'

const props = defineProps<{
  score: number
  level: number
}>()

const emit = defineEmits<{
  (e: 'restart'): void
}>()

const title = computed(() => {
  if (props.score >= 10000) return '外卖王者！🏆'
  if (props.score >= 5000) return '超级送餐员！⭐'
  return '恭喜通关！🎉'
})

const rating = computed(() => {
  if (props.score >= 10000) return '★★★★★'
  if (props.score >= 5000) return '★★★★'
  if (props.score >= 3000) return '★★★'
  return '★★'
})

const handleRestart = () => {
  emit('restart')
}

const getConfettiStyle = (i: number) => {
  const colors = ['#FF6B6B', '#4ECDC4', '#FFD93D', '#FF9F43', '#AA96DA', '#FFFFFF']
  const color = colors[i % colors.length]
  const left = `${5 + (i * 5) % 90}%`
  const delay = `${i * 0.15}s`
  const duration = `${2.5 + Math.random() * 2}s`

  return {
    backgroundColor: color,
    left,
    animationDelay: delay,
    animationDuration: duration
  }
}
</script>

<template>
  <div class="victory-page">
    <div class="background">
      <div class="confetti" v-for="i in 20" :key="i" :style="getConfettiStyle(i)"></div>
    </div>

    <div class="content">
      <div class="happy-scooter">
        <div class="scooter">
          <div class="scooter-body"></div>
          <div class="scooter-box">
            <div class="star one"></div>
            <div class="star two"></div>
            <div class="star three"></div>
          </div>
          <div class="scooter-wheel front"></div>
          <div class="scooter-wheel back"></div>
        </div>
      </div>

      <h1 class="victory-title">{{ title }}</h1>

      <div class="rating-stars">
        <span class="star">{{ rating }}</span>
      </div>

      <div class="stats">
        <div class="stat-item">
          <span class="stat-icon">💰</span>
          <span class="stat-label">总分数</span>
          <span class="stat-value">{{ score }}</span>
        </div>
        <div class="stat-item">
          <span class="stat-icon">⭐</span>
          <span class="stat-label">通关关卡</span>
          <span class="stat-value">第 {{ level }} 关</span>
        </div>
        <div class="stat-item">
          <span class="stat-icon">🏆</span>
          <span class="stat-label">称号</span>
          <span class="stat-value small">{{ title.replace(/[🏆⭐🎉]/g, '') }}</span>
        </div>
      </div>

      <div class="celebration">
        <p class="celebration-text">太棒了！你是最棒的送餐员！</p>
        <p class="celebration-text">每一份外卖都准时送达！</p>
      </div>

      <button class="restart-btn" @click="handleRestart">
        <span class="btn-text">再玩一次</span>
        <span class="btn-icon">🎮</span>
      </button>
    </div>
  </div>
</template>

<style scoped>
.victory-page {
  width: 100%;
  height: 100%;
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
}

.background {
  position: absolute;
  width: 100%;
  height: 100%;
  background: linear-gradient(180deg, #FFD93D 0%, #FF9F43 30%, #FF6B6B 60%, #C44569 100%);
  z-index: 0;
}

.confetti {
  position: absolute;
  width: 15px;
  height: 15px;
  border-radius: 3px;
  animation: fall 3s linear infinite;
}

@keyframes fall {
  0% {
    transform: translateY(-100px) rotate(0deg);
    opacity: 1;
  }
  100% {
    transform: translateY(100vh) rotate(720deg);
    opacity: 0;
  }
}

.content {
  position: relative;
  z-index: 1;
  text-align: center;
  padding: 20px;
}

.happy-scooter {
  margin-bottom: 30px;
  display: flex;
  justify-content: center;
}

.scooter {
  position: relative;
  width: 120px;
  height: 100px;
  animation: bounce-happy 0.6s ease-in-out infinite;
}

@keyframes bounce-happy {
  0%, 100% {
    transform: translateY(0) rotate(-3deg);
  }
  50% {
    transform: translateY(-15px) rotate(3deg);
  }
}

.scooter-body {
  position: absolute;
  bottom: 20px;
  left: 10px;
  width: 100px;
  height: 45px;
  background: linear-gradient(145deg, #FF6B6B, #FF8E8E);
  border-radius: 10px;
  box-shadow: 0 4px 0 #E55A5A;
}

.scooter-box {
  position: absolute;
  top: 5px;
  left: 30px;
  width: 60px;
  height: 35px;
  background: linear-gradient(145deg, #FFD93D, #FFE66D);
  border-radius: 5px;
  box-shadow: 0 3px 0 #E6C235;
}

.star {
  position: absolute;
  width: 12px;
  height: 12px;
  background: #FFFFFF;
  clip-path: polygon(50% 0%, 61% 35%, 98% 35%, 68% 57%, 79% 91%, 50% 70%, 21% 91%, 32% 57%, 2% 35%, 39% 35%);
  animation: sparkle 1s ease-in-out infinite;
}

.star.one {
  top: 0;
  left: -10px;
  animation-delay: 0s;
}

.star.two {
  top: -10px;
  left: 25px;
  animation-delay: 0.3s;
}

.star.three {
  top: 0;
  right: -10px;
  animation-delay: 0.6s;
}

@keyframes sparkle {
  0%, 100% {
    transform: scale(1) rotate(0deg);
    opacity: 1;
  }
  50% {
    transform: scale(1.3) rotate(180deg);
    opacity: 0.7;
  }
}

.scooter-wheel {
  position: absolute;
  bottom: 10px;
  width: 25px;
  height: 25px;
  background: #333333;
  border-radius: 50%;
  box-shadow: inset 0 0 0 5px #555555;
}

.scooter-wheel.front {
  right: 15px;
}

.scooter-wheel.back {
  left: 15px;
}

.victory-title {
  font-size: 48px;
  font-weight: bold;
  color: #FFFFFF;
  text-shadow:
    3px 3px 0 #FF6B6B,
    -1px -1px 0 #FF9F43,
    1px -1px 0 #FF9F43,
    -1px 1px 0 #FF9F43,
    1px 1px 0 #FF9F43;
  margin: 0 0 20px 0;
  letter-spacing: 2px;
}

.rating-stars {
  margin-bottom: 30px;
}

.rating-stars .star {
  font-size: 48px;
  color: #FFD700;
  text-shadow: 2px 2px 0 #FFA500;
  animation: twinkle 1s ease-in-out infinite;
}

@keyframes twinkle {
  0%, 100% {
    opacity: 1;
  }
  50% {
    opacity: 0.8;
  }
}

.stats {
  display: flex;
  justify-content: center;
  gap: 25px;
  margin: 30px 0;
  flex-wrap: wrap;
}

.stat-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  background: rgba(255, 255, 255, 0.95);
  padding: 20px 25px;
  border-radius: 20px;
  box-shadow: 0 8px 30px rgba(0, 0, 0, 0.15);
  min-width: 130px;
}

.stat-icon {
  font-size: 36px;
}

.stat-label {
  font-size: 14px;
  color: #7F8C8D;
  font-weight: 500;
}

.stat-value {
  font-size: 26px;
  font-weight: bold;
  color: #555555;
}

.stat-value.small {
  font-size: 20px;
}

.celebration {
  background: rgba(255, 255, 255, 0.95);
  border-radius: 20px;
  padding: 20px 30px;
  margin: 20px auto;
  max-width: 380px;
  box-shadow: 0 8px 30px rgba(0, 0, 0, 0.15);
}

.celebration-text {
  font-size: 16px;
  color: #555555;
  margin: 10px 0;
  font-weight: 500;
}

.restart-btn {
  position: relative;
  margin-top: 30px;
  padding: 18px 55px;
  font-size: 24px;
  font-weight: bold;
  color: #FFFFFF;
  background: linear-gradient(145deg, #4ECDC4, #44B7AF);
  border: none;
  border-radius: 50px;
  cursor: pointer;
  box-shadow:
    0 6px 0 #3DA99E,
    0 10px 20px rgba(78, 205, 196, 0.4);
  transition: all 0.1s ease;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 12px;
  margin-left: auto;
  margin-right: auto;
}

.restart-btn:hover {
  transform: translateY(-2px);
  box-shadow:
    0 8px 0 #3DA99E,
    0 12px 25px rgba(78, 205, 196, 0.5);
}

.restart-btn:active {
  transform: translateY(3px);
  box-shadow:
    0 3px 0 #3DA99E,
    0 5px 10px rgba(78, 205, 196, 0.3);
}

.btn-text {
  letter-spacing: 2px;
}

.btn-icon {
  font-size: 28px;
}
</style>
