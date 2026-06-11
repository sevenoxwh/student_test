<template>
  <div class="loading-page" :class="{ 'fade-out': fading }">
    <div class="loading-center">
      <div class="orb-container">
        <div class="orb">
          <svg class="orb-icon" viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
            <circle cx="24" cy="24" r="22" stroke="currentColor" stroke-width="2" stroke-linecap="round" opacity="0.3"/>
            <circle cx="24" cy="24" r="16" stroke="currentColor" stroke-width="2" stroke-linecap="round" opacity="0.5" stroke-dasharray="4 4"/>
            <circle cx="24" cy="24" r="10" fill="currentColor" opacity="0.15"/>
            <path d="M20 24C20 21.7909 21.7909 20 24 20C26.2091 20 28 21.7909 28 24" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
            <circle cx="24" cy="28" r="1.5" fill="currentColor"/>
          </svg>
        </div>
        <div class="orb-ring orb-ring-1" />
        <div class="orb-ring orb-ring-2" />
        <div class="orb-ring orb-ring-3" />
      </div>
      <div class="loading-text">
        <span v-for="(char, i) in textChars" :key="i" class="char" :style="charStyle(i)">{{ char }}</span>
      </div>
      <div class="loading-sub">宿小管 AI · 智慧宿舍管理系统</div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'

const router = useRouter()
const fading = ref(false)
const text = '加载中······'
const textChars = computed(() => text.split(''))

function charStyle(i) {
  return {
    animationDelay: `${0.5 + i * 0.08}s`
  }
}

onMounted(() => {
  // 3秒后淡出并跳转
  setTimeout(() => {
    fading.value = true
    setTimeout(() => {
      router.replace('/login')
    }, 800)
  }, 3000)
})
</script>

<style scoped>
.loading-page {
  position: fixed;
  inset: 0;
  background: #E0E5EC;
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 9999;
  transition: opacity 0.8s cubic-bezier(0.4, 0, 0.2, 1);
}

.loading-page.fade-out {
  opacity: 0;
  pointer-events: none;
}

.loading-center {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 24px;
}

.orb-container {
  position: relative;
  width: 120px;
  height: 120px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.orb {
  width: 80px;
  height: 80px;
  border-radius: 50%;
  background: #E0E5EC;
  box-shadow: 8px 8px 16px #b8b9be, -8px -8px 16px #ffffff;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #5B8DEF;
  animation: orbBreathe 3s ease-in-out infinite;
  z-index: 2;
}

.orb-icon {
  width: 40px;
  height: 40px;
  animation: iconRotate 6s linear infinite;
}

.orb-ring {
  position: absolute;
  inset: 0;
  border-radius: 50%;
  border: 1.5px solid rgba(91, 141, 239, 0.25);
  opacity: 0;
  animation: ringExpand 2.4s ease-out infinite;
}

.orb-ring-1 { animation-delay: 0s; }
.orb-ring-2 { animation-delay: 0.8s; }
.orb-ring-3 { animation-delay: 1.6s; }

@keyframes orbBreathe {
  0%, 100% {
    box-shadow: 8px 8px 16px #b8b9be, -8px -8px 16px #ffffff;
    transform: scale(1);
  }
  50% {
    box-shadow: 12px 12px 24px #b8b9be, -12px -12px 24px #ffffff;
    transform: scale(1.04);
  }
}

@keyframes iconRotate {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}

@keyframes ringExpand {
  0% {
    transform: scale(0.6);
    opacity: 0.6;
  }
  100% {
    transform: scale(1.25);
    opacity: 0;
  }
}

.loading-text {
  font-size: 22px;
  font-weight: 500;
  color: #4A5568;
  letter-spacing: 2px;
  display: flex;
}

.char {
  opacity: 0;
  animation: charFadeIn 0.5s ease-out forwards;
  display: inline-block;
}

@keyframes charFadeIn {
  from {
    opacity: 0;
    transform: translateY(8px);
    filter: blur(4px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
    filter: blur(0);
  }
}

.loading-sub {
  font-size: 13px;
  color: #A0AEC0;
  letter-spacing: 1px;
  opacity: 0;
  animation: subFadeIn 1s ease-out 1.2s forwards;
}

@keyframes subFadeIn {
  from { opacity: 0; transform: translateY(6px); }
  to { opacity: 1; transform: translateY(0); }
}
</style>
