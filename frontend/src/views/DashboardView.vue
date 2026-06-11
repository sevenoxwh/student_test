<template>
  <div class="dashboard-page">
    <div class="dash-header">
      <button class="dash-back" @click="goBack">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" class="back-icon">
          <path d="M19 12H5M12 19l-7-7 7-7" />
        </svg>
        <span>返回</span>
      </button>
      <h1 class="dash-title">宿舍数据大屏</h1>
      <span class="dash-time">{{ nowTime }}</span>
    </div>

    <div class="dash-grid">
      <!-- 顶部 KPI -->
      <div class="kpi-card" v-for="k in kpis" :key="k.label">
        <div class="kpi-icon" :style="{ background: k.bg }">
          <component :is="k.icon" class="kpi-svg" />
        </div>
        <div class="kpi-info">
          <div class="kpi-value" :style="{ color: k.color }">{{ k.value }}</div>
          <div class="kpi-label">{{ k.label }}</div>
        </div>
      </div>

      <!-- 中间图表区 -->
      <div class="chart-card wide">
        <div class="chart-header">近7日报修趋势</div>
        <div class="bar-chart">
          <div v-for="(b, i) in repairTrend" :key="i" class="bar-wrap">
            <div class="bar-track">
              <div class="bar-fill" :style="{ height: b.pct + '%', background: b.color }" />
            </div>
            <span class="bar-label">{{ b.day }}</span>
          </div>
        </div>
      </div>

      <div class="chart-card">
        <div class="chart-header">查寝状态分布</div>
        <div class="donut-chart">
          <svg viewBox="0 0 100 100" class="donut-svg">
            <circle cx="50" cy="50" r="40" fill="none" stroke="rgba(255,255,255,0.08)" stroke-width="10" />
            <circle cx="50" cy="50" r="40" fill="none" stroke="#6FCF97" stroke-width="10"
              stroke-dasharray="188.5 62.8" stroke-linecap="round" transform="rotate(-90 50 50)" />
            <circle cx="50" cy="50" r="40" fill="none" stroke="#F2C94C" stroke-width="10"
              stroke-dasharray="31.4 220" stroke-dashoffset="-188.5" stroke-linecap="round" transform="rotate(-90 50 50)" />
            <circle cx="50" cy="50" r="40" fill="none" stroke="#EB5757" stroke-width="10"
              stroke-dasharray="12.6 238.8" stroke-dashoffset="-219.9" stroke-linecap="round" transform="rotate(-90 50 50)" />
          </svg>
          <div class="donut-center">
            <div class="donut-val">252</div>
            <div class="donut-text">总宿舍</div>
          </div>
        </div>
        <div class="donut-legend">
          <div class="legend-item"><span class="legend-dot" style="background:#6FCF97" />正常 248</div>
          <div class="legend-item"><span class="legend-dot" style="background:#F2C94C" />请假 2</div>
          <div class="legend-item"><span class="legend-dot" style="background:#EB5757" />缺勤 2</div>
        </div>
      </div>

      <!-- 通知与规章合并 -->
      <div class="chart-card">
        <div class="chart-header">通知与规章制度</div>
        <div class="combined-grid">
          <div class="combined-col">
            <div class="col-title">实时通知</div>
            <div class="notice-list compact">
              <div v-for="n in notices" :key="n.id" class="notice-item" :class="{ important: n.is_important }">
                <span class="notice-time">{{ n.time }}</span>
                <span class="notice-title">{{ n.title }}</span>
              </div>
            </div>
          </div>
          <div class="combined-col">
            <div class="col-title">规章制度</div>
            <div class="rule-list compact">
              <div v-for="(r, i) in rules" :key="i" class="rule-item">
                <span class="rule-dot" />
                <span class="rule-text">{{ r }}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- 底部列表 -->
      <div class="chart-card wide">
        <div class="chart-header">实时告警</div>
        <div class="alert-list">
          <div v-for="a in alerts" :key="a.id" class="alert-item" :class="a.level">
            <span class="alert-time">{{ a.time }}</span>
            <span class="alert-msg">{{ a.msg }}</span>
          </div>
        </div>
      </div>

      <div class="chart-card wide">
        <div class="chart-header">宿舍入住率</div>
        <div class="gauge-wrap">
          <svg viewBox="0 0 120 60" class="gauge-svg">
            <path :d="gaugeBgPath" fill="none" stroke="rgba(255,255,255,0.08)" stroke-width="8" stroke-linecap="round" />
            <path :d="gaugeFillPath" fill="none" stroke="#5B8DEF" stroke-width="8" stroke-linecap="round" />
          </svg>
          <div class="gauge-val">{{ occupancyRate }}%</div>
        </div>
        <div class="gauge-legend">已住 {{ occupied }} / 总床位 {{ totalBeds }}</div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted, computed } from 'vue'
import { useRouter } from 'vue-router'
import { Wrench, Users, Building, AlertTriangle } from 'lucide-vue-next'

const router = useRouter()

const nowTime = ref('')
let timer

function updateTime() {
  const d = new Date()
  nowTime.value = d.toLocaleString('zh-CN', { month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit' })
}

const kpis = [
  { label: '今日报修', value: 12, color: '#5B8DEF', bg: 'rgba(91,141,239,0.15)', icon: Wrench },
  { label: '在宿人数', value: 952, color: '#6FCF97', bg: 'rgba(111,207,151,0.15)', icon: Users },
  { label: '总宿舍数', value: 252, color: '#F2C94C', bg: 'rgba(242,201,76,0.15)', icon: Building },
  { label: '未处理告警', value: 3, color: '#EB5757', bg: 'rgba(235,87,87,0.15)', icon: AlertTriangle }
]

const repairTrend = [
  { day: '一', pct: 40, color: '#5B8DEF' },
  { day: '二', pct: 65, color: '#5B8DEF' },
  { day: '三', pct: 55, color: '#5B8DEF' },
  { day: '四', pct: 80, color: '#5B8DEF' },
  { day: '五', pct: 45, color: '#5B8DEF' },
  { day: '六', pct: 30, color: '#5B8DEF' },
  { day: '日', pct: 60, color: '#5B8DEF' }
]

const alerts = [
  { id: 1, time: '10:32', msg: '2#1207 空调异常高温', level: 'warn' },
  { id: 2, time: '09:15', msg: '3#502 门锁开启超时', level: 'danger' },
  { id: 3, time: '08:40', msg: '1#305 水浸传感器触发', level: 'warn' },
]

const notices = ref([
  { id: 1, time: '06-10', title: '期末宿舍安全检查通知', is_important: true },
  { id: 2, time: '06-08', title: '暑期留校申请开始', is_important: false },
  { id: 3, time: '06-05', title: '空调清洗安排', is_important: false },
  { id: 4, time: '06-03', title: '端午节假期留校登记', is_important: true },
  { id: 5, time: '06-01', title: '宿舍网络维护通知', is_important: false },
])

const rules = ref([
  '学生宿舍管理条例',
  '请假与外出管理办法',
  '安全用电与消防手册',
  '宿舍调宿实施细则',
  '访客登记管理制度'
])

// 入住率动态计算
const occupied = ref(952)
const totalBeds = ref(1008)
const occupancyRate = computed(() => ((occupied.value / totalBeds.value) * 100).toFixed(1))

const gaugeCx = 60
const gaugeCy = 60
const gaugeR = 50

function arcPath(cx, cy, r, pct) {
  const startAngle = Math.PI
  const endAngle = Math.PI * (1 + pct)
  const x1 = cx + r * Math.cos(startAngle)
  const y1 = cy + r * Math.sin(startAngle)
  const x2 = cx + r * Math.cos(endAngle)
  const y2 = cy + r * Math.sin(endAngle)
  return `M${x1} ${y1} A${r} ${r} 0 0 1 ${x2} ${y2}`
}

const gaugeBgPath = computed(() => arcPath(gaugeCx, gaugeCy, gaugeR, 1))
const gaugeFillPath = computed(() => arcPath(gaugeCx, gaugeCy, gaugeR, occupied.value / totalBeds.value))

function goBack() {
  router.push('/classic/workorder')
}

onMounted(() => {
  updateTime()
  timer = setInterval(updateTime, 1000)
})

onUnmounted(() => {
  clearInterval(timer)
})
</script>

<style scoped>
.dashboard-page {
  width: 100%;
  min-height: 100vh;
  background: #0F172A;
  padding: 24px;
  color: #F8FAFC;
  position: relative;
  overflow: hidden;
}

.dash-header {
  display: grid;
  grid-template-columns: 1fr auto 1fr;
  align-items: center;
  margin-bottom: 20px;
  gap: 12px;
  position: relative;
  z-index: 1;
}

.dash-back {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 6px 12px;
  border-radius: 8px;
  border: 1px solid rgba(148,163,184,0.2);
  background: rgba(30,41,59,0.5);
  color: #94A3B8;
  font-size: 13px;
  cursor: pointer;
  transition: all 0.2s;
  justify-self: start;
}

.dash-back:hover {
  background: rgba(30,41,59,0.8);
  color: #F8FAFC;
  border-color: rgba(148,163,184,0.4);
}

.back-icon {
  width: 14px;
  height: 14px;
}

.dash-title {
  font-size: 20px;
  font-weight: 600;
  color: #F8FAFC;
  margin: 0;
  text-shadow: 0 0 20px rgba(91,141,239,0.3);
  text-align: center;
}

.dash-time {
  font-size: 13px;
  color: #94A3B8;
  font-family: var(--font-mono);
  justify-self: end;
}

.dash-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 16px;
  position: relative;
  z-index: 1;
}

.combined-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;
  flex: 1;
}

.combined-col {
  display: flex;
  flex-direction: column;
}

.col-title {
  font-size: 12px;
  color: #94A3B8;
  margin-bottom: 8px;
  padding-bottom: 6px;
  border-bottom: 1px solid rgba(148,163,184,0.12);
}

.notice-list.compact,
.rule-list.compact {
  gap: 6px;
}

.kpi-card {
  background: rgba(30, 41, 59, 0.6);
  border: 1px solid rgba(148, 163, 184, 0.12);
  border-radius: 14px;
  padding: 18px;
  display: flex;
  align-items: center;
  gap: 14px;
  backdrop-filter: blur(10px);
}

.kpi-icon {
  width: 44px;
  height: 44px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: inherit;
}

.kpi-svg {
  width: 22px;
  height: 22px;
  color: inherit;
}

.kpi-value {
  font-size: 24px;
  font-weight: 700;
  margin-bottom: 2px;
}

.kpi-label {
  font-size: 12px;
  color: #94A3B8;
}

.chart-card {
  background: rgba(30, 41, 59, 0.6);
  border: 1px solid rgba(148, 163, 184, 0.12);
  border-radius: 14px;
  padding: 18px;
  backdrop-filter: blur(10px);
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.chart-card.wide {
  grid-column: span 2;
}

.chart-header {
  font-size: 14px;
  font-weight: 600;
  color: #F8FAFC;
}

.bar-chart {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 10px;
  height: 140px;
  padding-top: 10px;
}

.bar-wrap {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
}

.bar-track {
  width: 100%;
  height: 120px;
  background: rgba(255,255,255,0.06);
  border-radius: 8px;
  position: relative;
  overflow: hidden;
}

.bar-fill {
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  border-radius: 8px;
  transition: height 1s ease;
}

.bar-label {
  font-size: 11px;
  color: #94A3B8;
}

.donut-chart {
  position: relative;
  width: 140px;
  height: 140px;
  margin: 0 auto;
}

.donut-svg {
  width: 100%;
  height: 100%;
}

.donut-center {
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
}

.donut-val {
  font-size: 22px;
  font-weight: 700;
  color: #F8FAFC;
}

.donut-text {
  font-size: 11px;
  color: #94A3B8;
}

.donut-legend {
  display: flex;
  justify-content: center;
  gap: 16px;
  font-size: 12px;
  color: #94A3B8;
}

.legend-item {
  display: flex;
  align-items: center;
  gap: 6px;
}

.legend-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
}

.alert-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.alert-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 10px 14px;
  border-radius: 10px;
  background: rgba(255,255,255,0.04);
  font-size: 13px;
}

.alert-time {
  font-family: var(--font-mono);
  color: #64748B;
  font-size: 12px;
  flex-shrink: 0;
}

.alert-msg {
  color: #CBD5E1;
}

.alert-item.warn {
  border-left: 3px solid #F2C94C;
}

.alert-item.danger {
  border-left: 3px solid #EB5757;
}

.gauge-wrap {
  position: relative;
  width: 160px;
  margin: 0 auto;
}

.gauge-svg {
  width: 100%;
  height: auto;
}

.gauge-val {
  text-align: center;
  font-size: 22px;
  font-weight: 700;
  color: #5B8DEF;
  margin-top: 4px;
}

.gauge-legend {
  text-align: center;
  font-size: 12px;
  color: #94A3B8;
  margin-top: 4px;
}

/* Notice list */
.notice-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.notice-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 10px 14px;
  border-radius: 10px;
  background: rgba(255,255,255,0.04);
  font-size: 13px;
  transition: background 0.2s;
}

.notice-item:hover {
  background: rgba(255,255,255,0.08);
}

.notice-time {
  font-family: var(--font-mono);
  color: #64748B;
  font-size: 12px;
  flex-shrink: 0;
}

.notice-title {
  color: #CBD5E1;
}

.notice-item.important {
  border-left: 3px solid #F2C94C;
}

/* Rule list */
.rule-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.rule-item {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 8px 10px;
  border-radius: 8px;
  background: rgba(255,255,255,0.04);
  font-size: 13px;
  color: #CBD5E1;
}

.rule-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: #5B8DEF;
  flex-shrink: 0;
}

/* Scanning line animation for dashboard */
.dashboard-page::after {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 3px;
  background: linear-gradient(90deg, transparent, rgba(91,141,239,0.7), rgba(91,141,239,0.9), rgba(91,141,239,0.7), transparent);
  box-shadow: 0 0 12px rgba(91,141,239,0.4), 0 0 24px rgba(91,141,239,0.2);
  animation: scanLine 3s ease-in-out infinite;
  z-index: 2;
  pointer-events: none;
}

@keyframes scanLine {
  0%, 100% { transform: translateX(-100%); }
  50% { transform: translateX(100%); }
}
</style>
