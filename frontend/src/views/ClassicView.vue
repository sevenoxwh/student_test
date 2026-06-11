<template>
  <div class="classic-page" :class="{ 'dashboard-mode': isDashboard }">
    <aside v-if="!isDashboard" class="sidebar">
      <div class="sidebar-brand">
        <div class="brand-icon">
          <svg viewBox="0 0 48 48" fill="none" class="brand-svg">
            <circle cx="24" cy="24" r="22" stroke="currentColor" stroke-width="2.5" opacity="0.25"/>
            <circle cx="24" cy="24" r="15" stroke="currentColor" stroke-width="2" stroke-dasharray="3 3" opacity="0.45"/>
            <circle cx="24" cy="24" r="8" fill="currentColor" opacity="0.15"/>
          </svg>
        </div>
        <span class="brand-text">宿小管</span>
      </div>
      <nav class="sidebar-nav">
        <router-link
          v-for="item in navItems"
          :key="item.path"
          :to="item.path"
          class="nav-item"
          active-class="active"
        >
          <component :is="item.icon" class="nav-icon" />
          <span>{{ item.label }}</span>
        </router-link>
      </nav>
      <div class="sidebar-footer">
        <button class="switch-btn" @click="logout">
          <LogOut class="switch-icon" />
          <span>退出登录</span>
        </button>
      </div>
    </aside>

    <div class="classic-main">
      <header v-if="!isDashboard" class="classic-header">
        <div class="breadcrumb">
          <span class="bc-current">{{ currentTitle }}</span>
        </div>
        <div class="header-actions">
          <div class="search-box">
            <Search class="search-icon" />
            <input type="text" placeholder="搜索..." />
          </div>
          <div class="user-badge">
            <span class="user-name">{{ appStore.user?.name }}</span>
            <button class="header-logout" @click="logout">
              <LogOut class="logout-icon" />
            </button>
          </div>
        </div>
      </header>
      <main class="classic-content" :class="{ 'fullscreen': isDashboard }">
        <router-view />
      </main>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useAppStore } from '../stores/app.js'
import {
  Wrench, ClipboardCheck, FileText, Building, Bell, LayoutDashboard,
  Search, LogOut
} from 'lucide-vue-next'

const router = useRouter()
const route = useRoute()
const appStore = useAppStore()

const role = computed(() => appStore.user?.role)

const navItems = computed(() => {
  const base = [
    { label: '维修工单', path: '/classic/workorder', icon: Wrench },
    { label: '查寝管理', path: '/classic/checkin', icon: ClipboardCheck },
    { label: '请假管理', path: '/classic/leave', icon: FileText },
    { label: '房源管理', path: '/classic/dorm', icon: Building },
    { label: '通知中心', path: '/classic/notice', icon: Bell }
  ]
  if (role.value === 'leader') {
    base.push({ label: '数据大屏', path: '/classic/dashboard', icon: LayoutDashboard })
  }
  return base
})

const currentTitle = computed(() => {
  const item = navItems.value.find(n => n.path === route.path)
  return item ? item.label : '工作台'
})

const isDashboard = computed(() => route.path === '/classic/dashboard')

function logout() {
  appStore.logout()
  router.replace('/login')
}
</script>

<style scoped>
.classic-page {
  display: flex;
  width: 100vw;
  height: 100vh;
  background: #F8FAFC;
  overflow: hidden;
}

.sidebar {
  width: 220px;
  background: #FFFFFF;
  border-right: 1px solid #E2E8F0;
  display: flex;
  flex-direction: column;
  flex-shrink: 0;
}

.sidebar-brand {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 20px 20px 16px;
  border-bottom: 1px solid #E2E8F0;
}

.brand-icon {
  width: 32px;
  height: 32px;
  border-radius: 10px;
  background: #F1F5F9;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #2563EB;
}

.brand-svg {
  width: 18px;
  height: 18px;
}

.brand-text {
  font-size: 16px;
  font-weight: 600;
  color: #0F172A;
}

.sidebar-nav {
  flex: 1;
  padding: 12px 10px;
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.nav-item {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 10px 14px;
  border-radius: 10px;
  color: #64748B;
  font-size: 14px;
  text-decoration: none;
  transition: all 0.2s ease;
  position: relative;
}

.nav-item:hover {
  background: #F1F5F9;
  color: #0F172A;
}

.nav-item.active {
  background: #F1F5F9;
  color: #2563EB;
  font-weight: 500;
}

.nav-item.active::before {
  content: '';
  position: absolute;
  left: 0;
  top: 50%;
  transform: translateY(-50%);
  width: 3px;
  height: 18px;
  background: #2563EB;
  border-radius: 0 3px 3px 0;
}

.nav-icon {
  width: 18px;
  height: 18px;
}

.sidebar-footer {
  padding: 12px 10px;
  border-top: 1px solid #E2E8F0;
}

.switch-btn {
  width: 100%;
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px 14px;
  border-radius: 10px;
  border: 1px solid #E2E8F0;
  background: #FFFFFF;
  color: #64748B;
  font-size: 13px;
  cursor: pointer;
  transition: all 0.2s;
}

.switch-btn:hover {
  background: #F1F5F9;
  color: #2563EB;
  border-color: #2563EB;
}

.switch-icon {
  width: 16px;
  height: 16px;
}

.classic-main {
  flex: 1;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.classic-header {
  height: 56px;
  background: #FFFFFF;
  border-bottom: 1px solid #E2E8F0;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 24px;
  flex-shrink: 0;
}

.breadcrumb {
  font-size: 15px;
  font-weight: 600;
  color: #0F172A;
}

.header-actions {
  display: flex;
  align-items: center;
  gap: 16px;
}

.search-box {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 6px 12px;
  border-radius: 8px;
  background: #F8FAFC;
  border: 1px solid #E2E8F0;
  width: 220px;
}

.search-box input {
  border: none;
  background: transparent;
  outline: none;
  font-size: 13px;
  color: #0F172A;
  width: 100%;
}

.search-box input::placeholder {
  color: #94A3B8;
}

.search-icon {
  width: 15px;
  height: 15px;
  color: #94A3B8;
  flex-shrink: 0;
}

.user-badge {
  display: flex;
  align-items: center;
  gap: 10px;
}

.user-name {
  font-size: 13px;
  color: #64748B;
}

.header-logout {
  width: 28px;
  height: 28px;
  border-radius: 50%;
  border: none;
  background: transparent;
  color: #94A3B8;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.2s;
}

.header-logout:hover {
  background: #F1F5F9;
  color: #DC2626;
}

.logout-icon {
  width: 14px;
  height: 14px;
}

.classic-content {
  flex: 1;
  overflow-y: auto;
  padding: 24px;
}

.classic-content.fullscreen {
  padding: 0;
  overflow: hidden;
}
</style>
