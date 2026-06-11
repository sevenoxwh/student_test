<template>
  <div class="agent-page">
    <!-- 顶部模式切换 -->
    <div class="top-bar">
      <div class="mode-pill">
        <button
          v-for="m in modes"
          :key="m.value"
          class="mode-btn"
          :class="{ active: currentMode === m.value }"
          @click="switchMode(m.value)"
        >
          <component :is="m.icon" class="mode-icon" />
          <span>{{ m.label }}</span>
        </button>
      </div>
      <div class="user-pill">
        <span class="user-name">{{ appStore.user?.name }}</span>
        <button class="logout-btn" @click="logout">
          <LogOut class="logout-icon" />
        </button>
      </div>
    </div>

    <!-- 主区域 -->
    <div class="main-area">
      <!-- 左面板触发 -->
      <button v-show="!leftOpen" class="side-trigger left" @click="leftOpen = !leftOpen">
        <ChevronRight class="trigger-icon" />
      </button>

      <!-- 左侧面板 -->
      <transition name="slide-left">
        <div v-if="leftOpen" class="side-panel left-panel">
          <div class="panel-header">
            <span class="panel-title">我的工作台</span>
            <button class="panel-close" @click="leftOpen = false">
              <X class="close-icon" />
            </button>
          </div>
          <div class="panel-body scrollbar-hide">
            <BusinessCard
              title="我的工单"
              :items="workOrders"
              icon="Wrench"
              color="#5B8DEF"
              @clickItem="(item) => showDetail('workorder', item, workOrders.indexOf(item))"
            />
            <BusinessCard
              title="今日查寝"
              :items="checkIns"
              icon="ClipboardCheck"
              color="#6FCF97"
              @clickItem="(item) => showDetail('checkin', item, checkIns.indexOf(item))"
            />
          </div>
        </div>
      </transition>

      <!-- 中央对话区 -->
      <div class="chat-area">
        <div class="chat-history scrollbar-hide" ref="chatScroll">
          <div v-if="messages.length === 0" class="chat-welcome">
            <div class="welcome-orb">
              <svg viewBox="0 0 48 48" fill="none" class="welcome-orb-svg">
                <circle cx="24" cy="24" r="22" stroke="currentColor" stroke-width="2" opacity="0.3"/>
                <circle cx="24" cy="24" r="16" stroke="currentColor" stroke-width="2" stroke-dasharray="4 4" opacity="0.5"/>
                <circle cx="24" cy="24" r="10" fill="currentColor" opacity="0.15"/>
                <path d="M20 24C20 21.7909 21.7909 20 24 20C26.2091 20 28 21.7909 28 24" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
                <circle cx="24" cy="28" r="1.5" fill="currentColor"/>
              </svg>
            </div>
            <h2 class="welcome-title">您好，{{ appStore.user?.name }}</h2>
            <p class="welcome-desc">我是宿小管 AI，您的宿舍管理助手。请告诉我您需要什么帮助？</p>
          </div>

          <div
            v-for="(msg, idx) in messages"
            :key="idx"
            class="message-row"
            :class="{ 'user-row': msg.from === 'user', 'ai-row': msg.from === 'ai' }"
          >
            <div class="message-bubble" :class="msg.from">
              <div v-if="msg.from === 'ai'" class="bubble-avatar">
                <div class="avatar-orb mini">
                  <svg viewBox="0 0 48 48" fill="none" class="avatar-svg">
                    <circle cx="24" cy="24" r="22" stroke="currentColor" stroke-width="2.5" opacity="0.4"/>
                    <circle cx="24" cy="24" r="14" stroke="currentColor" stroke-width="2" stroke-dasharray="3 3" opacity="0.6"/>
                    <circle cx="24" cy="24" r="7" fill="currentColor" opacity="0.2"/>
                  </svg>
                </div>
              </div>
              <div class="bubble-content">
                <p class="bubble-text">{{ msg.text }}</p>
                <span class="bubble-time">{{ msg.time }}</span>
              </div>
            </div>
          </div>

          <!-- 思考中 -->
          <div v-if="isThinking" class="message-row ai-row">
            <div class="message-bubble ai">
              <div class="bubble-avatar">
                <div class="avatar-orb mini thinking">
                  <svg viewBox="0 0 48 48" fill="none" class="avatar-svg">
                    <circle cx="24" cy="24" r="22" stroke="currentColor" stroke-width="2.5" opacity="0.4"/>
                    <circle cx="24" cy="24" r="14" stroke="currentColor" stroke-width="2" stroke-dasharray="3 3" opacity="0.6"/>
                    <circle cx="24" cy="24" r="7" fill="currentColor" opacity="0.2"/>
                  </svg>
                </div>
              </div>
              <div class="bubble-content">
                <p class="bubble-text thinking-text">宿小管正在思考中<span class="dot">.</span><span class="dot">.</span><span class="dot">.</span></p>
              </div>
            </div>
          </div>
        </div>

        <!-- 快捷指令 -->
        <div class="quick-chips">
          <button
            v-for="chip in quickChips"
            :key="chip"
            class="quick-chip"
            @click="sendMessage(chip)"
          >
            {{ chip }}
          </button>
        </div>

        <!-- 输入区 -->
        <div class="input-area">
          <div class="input-box">
            <input
              v-model="inputText"
              type="text"
              placeholder="输入您的问题，或点击上方快捷指令..."
              @keydown.enter="sendMessage(inputText)"
            />
            <button class="send-btn" :disabled="!inputText.trim()" @click="sendMessage(inputText)">
              <Send class="send-icon" />
            </button>
          </div>
        </div>
      </div>

      <!-- 右面板触发 -->
      <button v-show="!rightOpen" class="side-trigger right" @click="rightOpen = !rightOpen">
        <ChevronLeft class="trigger-icon" />
      </button>

      <!-- 右侧面板 -->
      <transition name="slide-right">
        <div v-if="rightOpen" class="side-panel right-panel">
          <div class="panel-header">
            <span class="panel-title">规章制度 & 通知</span>
            <button class="panel-close" @click="rightOpen = false">
              <X class="close-icon" />
            </button>
          </div>
          <div class="panel-body scrollbar-hide">
            <BusinessCard
              title="规章制度速查"
              :items="rules"
              icon="BookOpen"
              color="#F2C94C"
              @clickItem="(item) => showDetail('rule', item, rules.indexOf(item))"
            />
            <BusinessCard
              title="通知中心"
              :items="notices"
              icon="Bell"
              color="#EB5757"
              @clickItem="(item) => showDetail('notice', item, notices.indexOf(item))"
            />
          </div>
        </div>
      </transition>
    </div>

    <!-- 详情弹窗 -->
    <transition name="fade">
      <div v-if="detailOpen" class="detail-modal" @click.self="detailOpen = false">
        <div class="detail-card">
          <div class="detail-header">
            <h3 class="detail-title">{{ detailTitle }}</h3>
            <button class="detail-close" @click="detailOpen = false">
              <X class="close-icon" />
            </button>
          </div>
          <div class="detail-body">
            <pre class="detail-content">{{ detailContent }}</pre>
          </div>
        </div>
      </div>
    </transition>
  </div>
</template>

<script setup>
import { ref, computed, nextTick, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useAppStore } from '../stores/app.js'
import {
  Bot, LayoutDashboard, LayoutList,
  ChevronRight, ChevronLeft, X, Send, LogOut,
  Wrench, ClipboardCheck, BookOpen, Bell
} from 'lucide-vue-next'
import BusinessCard from '../components/agent/BusinessCard.vue'
import { workorderApi, checkinApi, noticeApi } from '../api/index.js'

const router = useRouter()
const appStore = useAppStore()

const currentMode = ref('agent')
const userRole = computed(() => appStore.user?.role)
const modes = computed(() => {
  // 学生只能看到 Agent 模式
  if (userRole.value === 'student') {
    return [{ value: 'agent', label: 'Agent', icon: Bot }]
  }
  return [
    { value: 'agent', label: 'Agent', icon: Bot },
    { value: 'classic', label: '管理', icon: LayoutList },
    { value: 'screen', label: '大屏', icon: LayoutDashboard }
  ]
})

function switchMode(m) {
  currentMode.value = m
  if (m === 'classic') router.push('/classic')
  if (m === 'screen') router.push('/classic/dashboard')
}

function logout() {
  appStore.logout()
  router.replace('/login')
}

const leftOpen = ref(false)
const rightOpen = ref(false)

const workOrders = ref([])
const workOrdersRaw = ref([])
const checkIns = ref([])
const checkInsRaw = ref([])

const rules = ref([
  { label: '学生宿舍管理条例', status: '重点', time: '', detail: '第一章 总则\n第一条 为维护学生宿舍正常的学习、生活秩序，创造良好的宿舍环境，特制定本条例。\n\n第二章 住宿管理\n第二条 学生宿舍由学校宿管中心统一分配、调整和管理，未经批准不得擅自调换、占用、出租床位。\n\n第三章 安全管理\n第三条 严禁在宿舍内使用大功率电器、明火、私拉电线等行为。' },
  { label: '请假与外出管理办法', status: '必读', time: '', detail: '第一条 学生因病、因事需要离校外出，须提前在系统中提交请假申请。\n\n第二条 请假分为病假、事假两种，病假需提供医院证明。\n\n第三条 请假 1 天以内由辅导员审批，1-3 天由学院审批，3 天以上由学生处审批。' },
  { label: '安全用电与消防手册', status: '安全', time: '', detail: '一、安全用电须知\n1. 宿舍禁止使用电热水壶、电热毯、电饭煲等大功率电器。\n2. 每个宿舍每月免费电量 30 度，超出部分按 0.6 元/度收取。\n\n二、消防安全\n1. 严禁在宿舍内使用明火、点蜡烛、焚烧物品。\n2. 发现火情立即拨打 119 并通知宿管。' },
  { label: '宿舍调宿实施细则', status: '', time: '', detail: '第一条 学生因特殊原因需调换宿舍的，须填写《宿舍调换申请表》。\n\n第二条 调宿申请须经辅导员、宿管中心审批后方可办理。\n\n第三条 每学期第 1-2 周集中受理换宿申请，其他时间原则上不予受理。' }
])

const notices = ref([])
const noticesRaw = ref([])

async function loadPanelData() {
  try {
    const [woList, ciList, ntList] = await Promise.all([
      workorderApi.list().catch(() => []),
      checkinApi.list().catch(() => []),
      noticeApi.list().catch(() => [])
    ])
    workOrdersRaw.value = woList.slice(0, 5)
    workOrders.value = woList.slice(0, 5).map(r => ({
      label: r.type + (r.location ? ' - ' + r.location : ''),
      status: r.status,
      time: r.created_at ? r.created_at.slice(5, 16).replace('T', ' ') : ''
    }))
    checkInsRaw.value = ciList.slice(0, 5)
    checkIns.value = ciList.slice(0, 5).map(r => ({
      label: (r.date || '') + ' ' + (r.room_number || ''),
      status: r.status === '在寝' ? '已签到' : r.status,
      time: r.check_time ? r.check_time.slice(0, 5) : ''
    }))
    noticesRaw.value = ntList.slice(0, 5)
    notices.value = ntList.slice(0, 5).map(n => ({
      label: n.title,
      status: n.is_important ? '重要' : '',
      time: n.date ? n.date.slice(5) : ''
    }))
  } catch (e) {
    console.error(e)
  }
}

onMounted(loadPanelData)

// 详情弹窗
const detailOpen = ref(false)
const detailTitle = ref('')
const detailContent = ref('')

function showDetail(type, item, index) {
  detailOpen.value = true
  if (type === 'workorder') {
    const raw = workOrdersRaw.value[index]
    detailTitle.value = item.label
    detailContent.value = raw ? `类型：${raw.type}\n位置：${raw.location || '-'}\n状态：${raw.status}\n描述：${raw.description || '-'}\n提交时间：${raw.created_at || '-'}` : item.label
  } else if (type === 'checkin') {
    const raw = checkInsRaw.value[index]
    detailTitle.value = item.label
    detailContent.value = raw ? `日期：${raw.date}\n宿舍：${raw.room_number || '-'}\n状态：${raw.status}\n查寝时间：${raw.check_time || '-'}` : item.label
  } else if (type === 'rule') {
    detailTitle.value = item.label
    detailContent.value = item.detail || item.label
  } else if (type === 'notice') {
    const raw = noticesRaw.value[index]
    detailTitle.value = item.label
    detailContent.value = raw ? `标题：${raw.title}\n日期：${raw.date || '-'}\n重要程度：${raw.is_important ? '重要' : '普通'}\n内容：${raw.content || '-'}` : item.label
  }
}

const quickChips = [
  '我要报修',
  '查寝记录',
  '请病假',
  '查询宿舍规章',
  '今日通知'
]

const messages = ref([])
const inputText = ref('')
const chatScroll = ref(null)
const isThinking = ref(false)

async function sendMessage(text) {
  const t = text.trim()
  if (!t || isThinking.value) return
  const now = new Date()
  const timeStr = `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`

  messages.value.push({ from: 'user', text: t, time: timeStr })
  inputText.value = ''
  isThinking.value = true

  nextTick(() => {
    if (chatScroll.value) chatScroll.value.scrollTop = chatScroll.value.scrollHeight
  })

  try {
    const res = await fetch('http://localhost:3001/api/ai/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message: t })
    })
    const data = await res.json()
    messages.value.push({ from: 'ai', text: data.reply, time: timeStr })
  } catch (e) {
    messages.value.push({ from: 'ai', text: '网络异常，请稍后再试。', time: timeStr })
  } finally {
    isThinking.value = false
    nextTick(() => {
      if (chatScroll.value) chatScroll.value.scrollTop = chatScroll.value.scrollHeight
    })
  }
}
</script>

<style scoped>
.agent-page {
  width: 100vw;
  height: 100vh;
  background: #E0E5EC;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.top-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px 24px;
  flex-shrink: 0;
}

.mode-pill {
  display: inline-flex;
  background: #E0E5EC;
  box-shadow: inset 4px 4px 8px #b8b9be, inset -4px -4px 8px #ffffff;
  border-radius: 9999px;
  padding: 4px;
  gap: 4px;
}

.mode-btn {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 8px 16px;
  border-radius: 9999px;
  border: none;
  background: transparent;
  color: #A0AEC0;
  font-size: 13px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.3s ease;
}

.mode-btn:hover {
  color: #4A5568;
}

.mode-btn.active {
  background: #5B8DEF;
  color: #fff;
  box-shadow: 4px 4px 8px rgba(91,141,239,0.3);
}

.mode-icon {
  width: 16px;
  height: 16px;
}

.user-pill {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 6px 14px;
  border-radius: 9999px;
  background: #E0E5EC;
  box-shadow: 4px 4px 8px #b8b9be, -4px -4px 8px #ffffff;
}

.user-name {
  font-size: 13px;
  color: #4A5568;
  font-weight: 500;
}

.logout-btn {
  width: 28px;
  height: 28px;
  border-radius: 50%;
  border: none;
  background: transparent;
  color: #A0AEC0;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.2s;
}

.logout-btn:hover {
  color: #EB5757;
  background: rgba(235,87,87,0.08);
}

.logout-icon {
  width: 14px;
  height: 14px;
}

.main-area {
  flex: 1;
  display: flex;
  align-items: stretch;
  overflow: hidden;
  position: relative;
  padding: 0 16px 16px;
  gap: 12px;
}

.side-trigger {
  position: absolute;
  top: 50%;
  transform: translateY(-50%);
  width: 32px;
  height: 64px;
  border-radius: 16px;
  border: none;
  background: #E0E5EC;
  box-shadow: 4px 4px 8px #b8b9be, -4px -4px 8px #ffffff;
  color: #A0AEC0;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 10;
  transition: all 0.25s ease;
}

.side-trigger:hover {
  color: #5B8DEF;
  box-shadow: 6px 6px 12px #b8b9be, -6px -6px 12px #ffffff;
}

.side-trigger.left { left: 16px; }
.side-trigger.right { right: 16px; }

.trigger-icon {
  width: 16px;
  height: 16px;
}

.side-panel {
  width: 300px;
  flex-shrink: 0;
  background: #E0E5EC;
  border-radius: 20px;
  box-shadow: 8px 8px 16px #b8b9be, -8px -8px 16px #ffffff;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  z-index: 5;
}

.panel-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px 20px;
  border-bottom: 1px solid rgba(160,174,192,0.2);
}

.panel-title {
  font-size: 14px;
  font-weight: 600;
  color: #4A5568;
}

.panel-close {
  width: 28px;
  height: 28px;
  border-radius: 50%;
  border: none;
  background: transparent;
  color: #A0AEC0;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.2s;
}

.panel-close:hover {
  color: #4A5568;
  background: rgba(160,174,192,0.15);
}

.close-icon {
  width: 14px;
  height: 14px;
}

.panel-body {
  flex: 1;
  overflow-y: auto;
  padding: 16px;
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.chat-area {
  flex: 1;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  background: #E0E5EC;
  border-radius: 20px;
  box-shadow: inset 6px 6px 12px #b8b9be, inset -6px -6px 12px #ffffff;
  position: relative;
}

.chat-history {
  flex: 1;
  overflow-y: auto;
  padding: 24px;
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.chat-welcome {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 14px;
  padding: 40px 20px;
  text-align: center;
  animation: welcomeIn 0.8s ease-out forwards;
}

@keyframes welcomeIn {
  from { opacity: 0; transform: translateY(16px); }
  to { opacity: 1; transform: translateY(0); }
}

.welcome-orb {
  width: 72px;
  height: 72px;
  border-radius: 50%;
  background: #E0E5EC;
  box-shadow: 8px 8px 16px #b8b9be, -8px -8px 16px #ffffff;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #5B8DEF;
  animation: orbBreathe 3s ease-in-out infinite;
}

.welcome-orb-svg {
  width: 36px;
  height: 36px;
}

.welcome-title {
  font-size: 20px;
  font-weight: 600;
  color: #4A5568;
  margin: 0;
}

.welcome-desc {
  font-size: 13px;
  color: #A0AEC0;
  margin: 0;
  max-width: 320px;
  line-height: 1.6;
}

.message-row {
  display: flex;
  width: 100%;
}

.user-row {
  justify-content: flex-end;
}

.ai-row {
  justify-content: flex-start;
}

.message-bubble {
  display: flex;
  gap: 10px;
  max-width: 70%;
  align-items: flex-end;
}

.message-bubble.user {
  flex-direction: row-reverse;
}

.bubble-avatar {
  flex-shrink: 0;
}

.avatar-orb.mini {
  width: 36px;
  height: 36px;
  border-radius: 50%;
  background: #E0E5EC;
  box-shadow: 4px 4px 8px #b8b9be, -4px -4px 8px #ffffff;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #5B8DEF;
}

.avatar-svg {
  width: 20px;
  height: 20px;
}

.bubble-content {
  padding: 12px 16px;
  border-radius: 16px;
  font-size: 14px;
  line-height: 1.6;
}

.message-bubble.ai .bubble-content {
  background: #E0E5EC;
  box-shadow: 6px 6px 12px #b8b9be, -6px -6px 12px #ffffff;
  color: #4A5568;
  border-bottom-left-radius: 4px;
}

.message-bubble.user .bubble-content {
  background: #5B8DEF;
  color: #fff;
  box-shadow: 4px 4px 10px rgba(91,141,239,0.3);
  border-bottom-right-radius: 4px;
}

.bubble-text {
  margin: 0;
}

.bubble-time {
  display: block;
  font-size: 11px;
  margin-top: 6px;
  opacity: 0.6;
}

.message-bubble.user .bubble-time {
  color: rgba(255,255,255,0.7);
}

.quick-chips {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 10px;
  padding: 0 24px 16px;
}

.quick-chip {
  padding: 8px 16px;
  border-radius: 20px;
  border: none;
  background: #E0E5EC;
  box-shadow: 4px 4px 8px #b8b9be, -4px -4px 8px #ffffff;
  color: #4A5568;
  font-size: 13px;
  cursor: pointer;
  transition: all 0.25s ease;
}

.quick-chip:hover {
  box-shadow: 6px 6px 12px #b8b9be, -6px -6px 12px #ffffff;
  color: #5B8DEF;
  transform: translateY(-1px);
}

.input-area {
  padding: 16px 24px 20px;
  flex-shrink: 0;
}

.input-box {
  display: flex;
  align-items: center;
  gap: 10px;
  background: #E0E5EC;
  box-shadow: inset 4px 4px 8px #b8b9be, inset -4px -4px 8px #ffffff;
  border-radius: 16px;
  padding: 4px 4px 4px 16px;
}

.input-box input {
  flex: 1;
  border: none;
  background: transparent;
  outline: none;
  font-size: 14px;
  color: #4A5568;
  padding: 10px 0;
}

.input-box input::placeholder {
  color: #A0AEC0;
}

.send-btn {
  width: 40px;
  height: 40px;
  border-radius: 12px;
  border: none;
  background: #5B8DEF;
  color: #fff;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all 0.25s ease;
  flex-shrink: 0;
}

.send-btn:hover:not(:disabled) {
  background: #4A7DE0;
  transform: scale(1.05);
}

.send-btn:disabled {
  background: #A0AEC0;
  cursor: not-allowed;
  transform: none;
}

.send-icon {
  width: 18px;
  height: 18px;
}

/* Transitions */
.slide-left-enter-active, .slide-left-leave-active {
  transition: all 0.35s cubic-bezier(0.22, 1, 0.36, 1);
}
.slide-left-enter-from, .slide-left-leave-to {
  opacity: 0;
  transform: translateX(-20px);
}

.slide-right-enter-active, .slide-right-leave-active {
  transition: all 0.35s cubic-bezier(0.22, 1, 0.36, 1);
}
.slide-right-enter-from, .slide-right-leave-to {
  opacity: 0;
  transform: translateX(20px);
}

/* Thinking animation */
.avatar-orb.mini.thinking {
  animation: orbPulse 1.5s ease-in-out infinite;
}

@keyframes orbPulse {
  0%, 100% { box-shadow: 4px 4px 8px #b8b9be, -4px -4px 8px #ffffff; }
  50% { box-shadow: 2px 2px 4px #b8b9be, -2px -2px 4px #ffffff, 0 0 12px rgba(91,141,239,0.25); }
}

.thinking-text .dot {
  display: inline-block;
  animation: dotBounce 1.2s ease-in-out infinite;
}

.thinking-text .dot:nth-child(2) {
  animation-delay: 0.15s;
}

.thinking-text .dot:nth-child(3) {
  animation-delay: 0.3s;
}

@keyframes dotBounce {
  0%, 60%, 100% { transform: translateY(0); opacity: 0.5; }
  30% { transform: translateY(-4px); opacity: 1; }
}

/* Detail modal */
.detail-modal {
  position: fixed;
  inset: 0;
  background: rgba(15, 23, 42, 0.4);
  backdrop-filter: blur(4px);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 2000;
  padding: 24px;
}

.detail-card {
  background: #E0E5EC;
  border-radius: 20px;
  box-shadow: 12px 12px 24px #b8b9be, -12px -12px 24px #ffffff;
  width: 100%;
  max-width: 480px;
  max-height: 70vh;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.detail-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 20px 24px;
  border-bottom: 1px solid rgba(0,0,0,0.05);
}

.detail-title {
  font-size: 16px;
  font-weight: 600;
  color: #2D3748;
}

.detail-close {
  width: 32px;
  height: 32px;
  border-radius: 10px;
  border: none;
  background: #E0E5EC;
  box-shadow: 3px 3px 6px #b8b9be, -3px -3px 6px #ffffff;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  color: #4A5568;
}

.detail-body {
  padding: 20px 24px;
  overflow-y: auto;
}

.detail-content {
  font-size: 14px;
  line-height: 1.8;
  color: #4A5568;
  white-space: pre-wrap;
  font-family: inherit;
  margin: 0;
}

.fade-enter-active, .fade-leave-active {
  transition: opacity 0.25s ease;
}
.fade-enter-from, .fade-leave-to {
  opacity: 0;
}
</style>
