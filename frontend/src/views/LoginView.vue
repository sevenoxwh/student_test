<template>
  <div class="login-page">
    <div class="login-card">
      <div class="logo-area">
        <div class="logo-orb">
          <svg viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg" class="logo-svg">
            <circle cx="24" cy="24" r="22" stroke="currentColor" stroke-width="2" opacity="0.3"/>
            <circle cx="24" cy="24" r="16" stroke="currentColor" stroke-width="2" stroke-dasharray="4 4" opacity="0.5"/>
            <circle cx="24" cy="24" r="10" fill="currentColor" opacity="0.15"/>
            <path d="M20 24C20 21.7909 21.7909 20 24 20C26.2091 20 28 21.7909 28 24" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
            <circle cx="24" cy="28" r="1.5" fill="currentColor"/>
          </svg>
        </div>
        <h1 class="logo-title">宿小管 AI</h1>
        <p class="logo-subtitle">智慧宿舍管理系统</p>
      </div>

      <div class="role-section">
        <p class="section-label">选择您的身份</p>
        <div class="role-grid">
          <button
            v-for="r in roles"
            :key="r.value"
            class="role-btn"
            :class="{ active: selectedRole === r.value }"
            @click="selectedRole = r.value"
          >
            <component :is="r.icon" class="role-icon" />
            <span>{{ r.label }}</span>
          </button>
        </div>
      </div>

      <div class="account-section">
        <p class="section-label">预置账号</p>
        <div class="account-chips">
          <button
            v-for="a in filteredAccounts"
            :key="a.id"
            class="account-chip"
            :class="{ active: selectedAccount?.id === a.id }"
            @click="selectedAccount = a"
          >
            <span class="chip-name">{{ a.name }}</span>
            <span class="chip-id">{{ a.id }}</span>
          </button>
        </div>
      </div>

      <button class="login-btn" :disabled="!selectedAccount" @click="handleLogin">
        <span class="btn-text">进入系统</span>
        <svg class="btn-arrow" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <path d="M5 12h14M12 5l7 7-7 7" />
        </svg>
      </button>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { useAppStore } from '../stores/app.js'
import { User, ShieldCheck, GraduationCap } from 'lucide-vue-next'

const router = useRouter()
const appStore = useAppStore()

const roles = [
  { value: 'student', label: '学生', icon: GraduationCap },
  { value: 'housemaster', label: '宿管', icon: ShieldCheck },
  { value: 'leader', label: '校领导', icon: User }
]

const accounts = [
  { id: '2024001001', name: '张同学', role: 'student' },
  { id: '2024001056', name: '李同学', role: 'student' },
  { id: 'HM001', name: '王阿姨', role: 'housemaster' },
  { id: 'HM002', name: '赵叔叔', role: 'housemaster' },
  { id: 'LEAD01', name: '刘处长', role: 'leader' }
]

const selectedRole = ref('student')
const selectedAccount = ref(null)

const filteredAccounts = computed(() =>
  accounts.filter(a => a.role === selectedRole.value)
)

function handleLogin() {
  if (!selectedAccount.value) return
  appStore.setUser({
    id: selectedAccount.value.id,
    name: selectedAccount.value.name,
    role: selectedAccount.value.role
  })
  // 根据角色跳转到不同首页
  const role = selectedAccount.value.role
  if (role === 'student') {
    router.replace('/agent')
  } else if (role === 'housemaster') {
    router.replace('/classic')
  } else if (role === 'leader') {
    router.replace('/classic/dashboard')
  }
}
</script>

<style scoped>
.login-page {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #E0E5EC;
  padding: 24px;
}

.login-card {
  width: 100%;
  max-width: 420px;
  background: #E0E5EC;
  border-radius: 24px;
  padding: 40px 32px;
  box-shadow: 10px 10px 20px #b8b9be, -10px -10px 20px #ffffff;
  animation: cardEnter 0.8s cubic-bezier(0.22, 1, 0.36, 1) forwards;
}

@keyframes cardEnter {
  from { opacity: 0; transform: translateY(20px) scale(0.98); }
  to { opacity: 1; transform: translateY(0) scale(1); }
}

.logo-area {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10px;
  margin-bottom: 32px;
}

.logo-orb {
  width: 64px;
  height: 64px;
  border-radius: 50%;
  background: #E0E5EC;
  box-shadow: 6px 6px 12px #b8b9be, -6px -6px 12px #ffffff;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #5B8DEF;
  margin-bottom: 4px;
}

.logo-svg {
  width: 32px;
  height: 32px;
}

.logo-title {
  font-size: 24px;
  font-weight: 600;
  color: #4A5568;
  margin: 0;
  letter-spacing: 1px;
}

.logo-subtitle {
  font-size: 13px;
  color: #A0AEC0;
  margin: 0;
  letter-spacing: 2px;
}

.section-label {
  font-size: 12px;
  font-weight: 500;
  color: #A0AEC0;
  text-transform: uppercase;
  letter-spacing: 1.5px;
  margin-bottom: 12px;
}

.role-section {
  margin-bottom: 24px;
}

.role-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 12px;
}

.role-btn {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  padding: 16px 8px;
  border-radius: 16px;
  border: none;
  background: #E0E5EC;
  box-shadow: 6px 6px 12px #b8b9be, -6px -6px 12px #ffffff;
  color: #A0AEC0;
  font-size: 13px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.3s ease;
}

.role-btn:hover {
  box-shadow: 8px 8px 16px #b8b9be, -8px -8px 16px #ffffff;
  color: #4A5568;
}

.role-btn.active {
  box-shadow: inset 6px 6px 10px #b8b9be, inset -6px -6px 10px #ffffff;
  color: #5B8DEF;
}

.role-icon {
  width: 24px;
  height: 24px;
}

.account-section {
  margin-bottom: 28px;
}

.account-chips {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.account-chip {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 8px 14px;
  border-radius: 24px;
  border: none;
  background: #E0E5EC;
  box-shadow: 4px 4px 8px #b8b9be, -4px -4px 8px #ffffff;
  color: #4A5568;
  font-size: 13px;
  cursor: pointer;
  transition: all 0.25s ease;
}

.account-chip:hover {
  box-shadow: 6px 6px 12px #b8b9be, -6px -6px 12px #ffffff;
}

.account-chip.active {
  box-shadow: inset 4px 4px 8px #b8b9be, inset -4px -4px 8px #ffffff;
  color: #5B8DEF;
}

.chip-id {
  font-size: 11px;
  color: #A0AEC0;
  font-family: var(--font-mono);
}

.account-chip.active .chip-id {
  color: #5B8DEF;
  opacity: 0.7;
}

.login-btn {
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 14px;
  border-radius: 16px;
  border: none;
  background: #5B8DEF;
  color: #fff;
  font-size: 15px;
  font-weight: 500;
  cursor: pointer;
  box-shadow: 6px 6px 12px rgba(91,141,239,0.3), -6px -6px 12px #ffffff;
  transition: all 0.3s ease;
}

.login-btn:hover:not(:disabled) {
  background: #4A7DE0;
  box-shadow: 8px 8px 16px rgba(91,141,239,0.4), -8px -8px 16px #ffffff;
  transform: translateY(-1px);
}

.login-btn:disabled {
  background: #A0AEC0;
  cursor: not-allowed;
  box-shadow: none;
}

.btn-arrow {
  width: 18px;
  height: 18px;
  transition: transform 0.3s ease;
}

.login-btn:hover:not(:disabled) .btn-arrow {
  transform: translateX(3px);
}
</style>
