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
  if (props.score >= 1000) return '外卖小达人！'
  if (props.score >= 500) return '还不错哦！'
  return '继续加油！'
})

const handleRestart = () => {
  emit('restart')
}
</script>

<template>
  <div class="gameover-page">
    <div class="background"></div>

    <div class="content">
      <div class="sad-scooter">
        <div class="scooter">
          <div class="scooter-body"></div>
          <div class="scooter-box">
            <div class="food-spill"></div>
          </div>
          <div class="scooter-wheel front tilted"></div>
          <div class="scooter-wheel back"></div>
        </div>
      </div>

      <h1 class="gameover-title">游戏结束</h1>
      <h2 class="subtitle">{{ title }}</h2>

      <div class="stats">
        <div class="stat-item">
          <span class="stat-icon">💰</span>
          <span class="stat-label">最终分数</span>
          <span class="stat-value">{{ score }}</span>
        </div>
        <div class="stat-item">
          <span class="stat-icon">⭐</span>
          <span class="stat-label">到达关卡</span>
          <span class="stat-value">第 {{ level }} 关</span>
        </div>
      </div>

      <div class="tips">
        <p>💡 提示：左右移动躲避障碍物</p>
        <p>💡 提示：跳起来可以越过矮障碍</p>
        <p>💡 提示：蹲下可以避开高障碍</p>
      </div>

      <button class="restart-btn" @click="handleRestart">
        <span class="btn-text">再来一次</span>
        <span class="btn-icon">🔄</span>
      </button>
    </div>
  </div>
</template>

<style scoped>
.gameover-page {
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
  background: linear-gradient(180deg, #95A5A6 0%, #BDC3C7 50%, #D5DBDB 100%);
  z-index: 0;
}

.content {
  position: relative;
  z-index: 1;
  text-align: center;
  padding: 20px;
}

.sad-scooter {
  margin-bottom: 30px;
  display: flex;
  justify-content: center;
}

.scooter {
  position: relative;
  width: 120px;
  height: 100px;
  animation: shake 0.5s ease-in-out infinite;
}

@keyframes shake {
  0%, 100% {
    transform: rotate(-2deg);
  }
  50% {
    transform: rotate(2deg);
  }
}

.scooter-body {
  position: absolute;
  bottom: 20px;
  left: 10px;
  width: 100px;
  height: 45px;
  background: #95A5A6;
  border-radius: 10px;
  box-shadow: 0 4px 0 #7F8C8D;
}

.scooter-box {
  position: absolute;
  top: 15px;
  left: 30px;
  width: 60px;
  height: 25px;
  background: #BDC3C7;
  border-radius: 5px;
  box-shadow: 0 3px 0 #95A5A6;
  transform: rotate(-15deg);
}

.food-spill {
  position: absolute;
  bottom: -5px;
  right: -10px;
  width: 20px;
  height: 15px;
  background: linear-gradient(145deg, #FF6B6B, #FF9F43);
  border-radius: 50%;
  opacity: 0.8;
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

.scooter-wheel.tilted {
  transform: rotate(20deg);
}

.gameover-title {
  font-size: 48px;
  font-weight: bold;
  color: #E74C3C;
  text-shadow: 2px 2px 0 #FFFFFF;
  margin: 0 0 10px 0;
}

.subtitle {
  font-size: 28px;
  font-weight: bold;
  color: #7F8C8D;
  margin: 0 0 30px 0;
}

.stats {
  display: flex;
  justify-content: center;
  gap: 40px;
  margin: 30px 0;
  flex-wrap: wrap;
}

.stat-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  background: rgba(255, 255, 255, 0.95);
  padding: 20px 30px;
  border-radius: 20px;
  box-shadow: 0 5px 20px rgba(0, 0, 0, 0.1);
  min-width: 140px;
}

.stat-icon {
  font-size: 36px;
}

.stat-label {
  font-size: 16px;
  color: #7F8C8D;
  font-weight: 500;
}

.stat-value {
  font-size: 28px;
  font-weight: bold;
  color: #555555;
}

.tips {
  background: rgba(255, 255, 255, 0.9);
  border-radius: 20px;
  padding: 15px 25px;
  margin: 20px auto;
  max-width: 380px;
  box-shadow: 0 5px 20px rgba(0, 0, 0, 0.1);
}

.tips p {
  font-size: 14px;
  color: #7F8C8D;
  margin: 8px 0;
  font-weight: 500;
}

.restart-btn {
  position: relative;
  margin-top: 30px;
  padding: 18px 55px;
  font-size: 24px;
  font-weight: bold;
  color: #FFFFFF;
  background: linear-gradient(145deg, #FF6B6B, #E74C3C);
  border: none;
  border-radius: 50px;
  cursor: pointer;
  box-shadow:
    0 6px 0 #C0392B,
    0 10px 20px rgba(231, 76, 60, 0.4);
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
    0 8px 0 #C0392B,
    0 12px 25px rgba(231, 76, 60, 0.5);
}

.restart-btn:active {
  transform: translateY(3px);
  box-shadow:
    0 3px 0 #C0392B,
    0 5px 10px rgba(231, 76, 60, 0.3);
}

.btn-text {
  letter-spacing: 2px;
}

.btn-icon {
  font-size: 28px;
}
</style>
