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
        <h3 class="table-title">请假记录</h3>
        <button class="table-action">+ 新建请假</button>
      </div>
      <table class="data-table">
        <thead>
          <tr>
            <th>学号</th>
            <th>姓名</th>
            <th>类型</th>
            <th>起止时间</th>
            <th>状态</th>
            <th>事由</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="row in rows" :key="row.id">
            <td class="mono">{{ row.student_code }}</td>
            <td>{{ row.student_name }}</td>
            <td>{{ row.type }}</td>
            <td class="mono">{{ row.start_date }} ~ {{ row.end_date }}</td>
            <td><span class="tag" :class="statusClass(row.status)">{{ row.status }}</span></td>
            <td>{{ row.reason }}</td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { leaveApi } from '../api/index.js'

const stats = ref([
  { label: '待审批', value: 0, color: '#D97706' },
  { label: '已通过', value: 0, color: '#059669' },
  { label: '已驳回', value: 0, color: '#DC2626' },
  { label: '本月累计', value: 0, color: '#0F172A' }
])

const rows = ref([])

function statusClass(status) {
  const map = { '审批中': 'pending', '已通过': 'approved', '已驳回': 'rejected' }
  return map[status] || 'pending'
}

async function loadData() {
  try {
    const [statData, listData] = await Promise.all([
      leaveApi.stats(),
      leaveApi.list()
    ])
    stats.value = [
      { label: '待审批', value: statData.pending, color: '#D97706' },
      { label: '已通过', value: statData.approved, color: '#059669' },
      { label: '已驳回', value: statData.rejected, color: '#DC2626' },
      { label: '本月累计', value: statData.total, color: '#0F172A' }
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
.tag.pending { background: rgba(217,119,6,0.1); color: #B45309; }
.tag.approved { background: rgba(5,150,105,0.1); color: #047857; }
.tag.rejected { background: rgba(220,38,38,0.1); color: #B91C1C; }
</style>
