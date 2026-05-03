<script setup lang="ts">
const emit = defineEmits<{
  (e: 'start'): void
}>()

const handleStart = () => {
  emit('start')
}
</script>

<template>
  <div class="start-page">
    <div class="background"></div>

    <div class="content">
      <div class="game-title">
        <h1 class="title">外卖小车车</h1>
        <h2 class="subtitle">跑酷大冒险</h2>
      </div>

      <div class="character-preview">
        <div class="scooter">
          <div class="scooter-body"></div>
          <div class="scooter-box"></div>
          <div class="scooter-wheel front"></div>
          <div class="scooter-wheel back"></div>
        </div>
      </div>

      <div class="instructions">
        <div class="instruction-item">
          <span class="key">←</span>
          <span class="key">→</span>
          <span class="text">左右移动</span>
        </div>
        <div class="instruction-item">
          <span class="key">↑</span>
          <span class="text">跳跃</span>
        </div>
        <div class="instruction-item">
          <span class="key">↓</span>
          <span class="text">蹲下</span>
        </div>
      </div>

      <div class="tips">
        <p>💰 收集金币和餐盒获得分数</p>
        <p>🍔 连续送餐可获得连击奖励</p>
        <p>⚠️ 小心障碍物！别撞到它们</p>
      </div>

      <button class="start-btn" @click="handleStart">
        <span class="btn-text">开始游戏</span>
        <span class="btn-icon">🚀</span>
      </button>
    </div>
  </div>
</template>

<style scoped>
.start-page {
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
  background: linear-gradient(180deg, #87CEEB 0%, #E0F6FF 50%, #98D8AA 100%);
  z-index: 0;
}

.background::before {
  content: '';
  position: absolute;
  width: 100%;
  height: 100%;
  background-image:
    radial-gradient(circle at 20% 20%, rgba(255, 255, 255, 0.8) 0%, transparent 50%),
    radial-gradient(circle at 80% 30%, rgba(255, 255, 255, 0.6) 0%, transparent 40%),
    radial-gradient(circle at 50% 10%, rgba(255, 255, 255, 0.7) 0%, transparent 35%);
}

.content {
  position: relative;
  z-index: 1;
  text-align: center;
  padding: 20px;
}

.game-title {
  margin-bottom: 30px;
}

.title {
  font-size: 56px;
  font-weight: bold;
  color: #FF6B6B;
  text-shadow:
    3px 3px 0 #FFFFFF,
    -1px -1px 0 #FF9F43,
    1px -1px 0 #FF9F43,
    -1px 1px 0 #FF9F43,
    1px 1px 0 #FF9F43;
  margin: 0;
  letter-spacing: 4px;
}

.subtitle {
  font-size: 36px;
  font-weight: bold;
  color: #4ECDC4;
  text-shadow: 2px 2px 0 #FFFFFF;
  margin: 10px 0 0 0;
  letter-spacing: 2px;
}

.character-preview {
  margin: 30px 0;
  display: flex;
  justify-content: center;
}

.scooter {
  position: relative;
  width: 120px;
  height: 100px;
  animation: bounce 1s ease-in-out infinite;
}

.scooter-body {
  position: absolute;
  bottom: 20px;
  left: 10px;
  width: 100px;
  height: 45px;
  background: #FF6B6B;
  border-radius: 10px;
  box-shadow: 0 4px 0 #E55A5A;
}

.scooter-box {
  position: absolute;
  top: 5px;
  left: 30px;
  width: 60px;
  height: 35px;
  background: #FF9F43;
  border-radius: 5px;
  box-shadow: 0 3px 0 #E88B3A;
}

.scooter-wheel {
  position: absolute;
  bottom: 10px;
  width: 25px;
  height: 25px;
  background: #333333;
  border-radius: 50%;
  box-shadow: inset 0 0 0 5px #666666;
}

.scooter-wheel.front {
  right: 15px;
}

.scooter-wheel.back {
  left: 15px;
}

@keyframes bounce {
  0%, 100% {
    transform: translateY(0);
  }
  50% {
    transform: translateY(-10px);
  }
}

.instructions {
  display: flex;
  justify-content: center;
  gap: 40px;
  margin: 30px 0;
  flex-wrap: wrap;
}

.instruction-item {
  display: flex;
  align-items: center;
  gap: 10px;
}

.key {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 50px;
  height: 50px;
  background: linear-gradient(145deg, #FFFFFF, #E8E8E8);
  border: 3px solid #CCCCCC;
  border-radius: 10px;
  font-size: 24px;
  font-weight: bold;
  color: #555555;
  box-shadow: 0 4px 0 #BBBBBB;
}

.text {
  font-size: 18px;
  font-weight: bold;
  color: #555555;
}

.tips {
  background: rgba(255, 255, 255, 0.9);
  border-radius: 20px;
  padding: 20px 30px;
  margin: 20px auto;
  max-width: 400px;
  box-shadow: 0 5px 20px rgba(0, 0, 0, 0.1);
}

.tips p {
  font-size: 16px;
  color: #555555;
  margin: 10px 0;
  font-weight: 500;
}

.start-btn {
  position: relative;
  margin-top: 40px;
  padding: 20px 60px;
  font-size: 28px;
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
  gap: 15px;
  margin-left: auto;
  margin-right: auto;
}

.start-btn:hover {
  transform: translateY(-2px);
  box-shadow:
    0 8px 0 #3DA99E,
    0 12px 25px rgba(78, 205, 196, 0.5);
}

.start-btn:active {
  transform: translateY(3px);
  box-shadow:
    0 3px 0 #3DA99E,
    0 5px 10px rgba(78, 205, 196, 0.3);
}

.btn-text {
  letter-spacing: 2px;
}

.btn-icon {
  font-size: 32px;
}
</style>
