<template>
  <div class="page-wrapper">
    <div class="stats-row">
      <div v-for="s in stats" :key="s.label" class="stat-card">
        <div class="stat-value" :style="{ color: s.color }">{{ s.value }}</div>
        <div class="stat-label">{{ s.label }}</div>
      </div>
    </div>
    <div class="table-card">
      <div class="table-header">
        <h3 class="table-title">查寝记录</h3>
        <button class="table-action">+ 新建查寝</button>
      </div>
      <table class="data-table">
        <thead>
          <tr>
            <th>日期</th>
            <th>楼栋</th>
            <th>宿舍</th>
            <th>状态</th>
            <th>备注</th>
            <th>检查人</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="row in rows" :key="row.id">
            <td class="mono">{{ row.date }}</td>
            <td>{{ row.building_name }}</td>
            <td>{{ row.room_number }}</td>
            <td><span class="tag" :class="statusClass(row.status)">{{ row.status }}</span></td>
            <td>{{ row.note || '-' }}</td>
            <td>{{ row.confirmed_by || '-' }}</td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { checkinApi } from '../api/index.js'

const stats = ref([
  { label: '今日应查', value: 0, color: '#0F172A' },
  { label: '已签到', value: 0, color: '#059669' },
  { label: '缺勤', value: 0, color: '#DC2626' },
  { label: '请假', value: 0, color: '#D97706' }
])

const rows = ref([])

function statusClass(status) {
  const map = { '在寝': 'normal', '缺勤': 'absent', '请假': 'leave' }
  return map[status] || 'normal'
}

async function loadData() {
  try {
    const [statData, listData] = await Promise.all([
      checkinApi.stats(),
      checkinApi.list()
    ])
    stats.value = [
      { label: '今日应查', value: statData.total, color: '#0F172A' },
      { label: '已签到', value: statData.normal, color: '#059669' },
      { label: '缺勤', value: statData.absent, color: '#DC2626' },
      { label: '请假', value: statData.leave, color: '#D97706' }
    ]
    rows.value = listData
  } catch (e) {
    console.error(e)
  }
}

onMounted(loadData)
</script>

<style scoped>
.page-wrapper { display: flex; flex-direction: column; gap: 20px; }
.stats-row { display: grid; grid-template-columns: repeat(4, 1fr); gap: 16px; }
.stat-card { background: #FFFFFF; border-radius: 12px; padding: 20px; box-shadow: 0 1px 3px rgba(0,0,0,0.05); border: 1px solid #E2E8F0; }
.stat-value { font-size: 28px; font-weight: 700; margin-bottom: 4px; }
.stat-label { font-size: 13px; color: #64748B; }
.table-card { background: #FFFFFF; border-radius: 12px; border: 1px solid #E2E8F0; box-shadow: 0 1px 3px rgba(0,0,0,0.05); overflow: hidden; }
.table-header { display: flex; align-items: center; justify-content: space-between; padding: 16px 20px; border-bottom: 1px solid #E2E8F0; }
.table-title { font-size: 15px; font-weight: 600; color: #0F172A; margin: 0; }
.table-action { padding: 6px 14px; border-radius: 8px; border: none; background: #2563EB; color: #fff; font-size: 13px; cursor: pointer; transition: background 0.2s; }
.table-action:hover { background: #1D4ED8; }
.data-table { width: 100%; border-collapse: collapse; font-size: 13px; }
.data-table thead th { background: #F8FAFC; color: #64748B; font-weight: 500; text-align: left; padding: 12px 20px; border-bottom: 1px solid #E2E8F0; }
.data-table tbody td { padding: 14px 20px; color: #334155; border-bottom: 1px solid #F1F5F9; }
.data-table tbody tr:last-child td { border-bottom: none; }
.data-table tbody tr:hover { background: #F8FAFC; }
.mono { font-family: var(--font-mono); font-size: 12px; }
.tag { display: inline-block; padding: 3px 10px; border-radius: 6px; font-size: 12px; font-weight: 500; }
.tag.normal { background: rgba(5,150,105,0.1); color: #047857; }
.tag.absent { background: rgba(220,38,38,0.1); color: #B91C1C; }
.tag.leave { background: rgba(217,119,6,0.1); color: #B45309; }
</style>
