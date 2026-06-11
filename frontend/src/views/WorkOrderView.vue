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
        <h3 class="table-title">维修工单列表</h3>
        <button class="table-action">+ 新建工单</button>
      </div>
      <table class="data-table">
        <thead>
          <tr>
            <th>工单号</th>
            <th>报修人</th>
            <th>类型</th>
            <th>位置</th>
            <th>描述</th>
            <th>状态</th>
            <th>提交时间</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="row in rows" :key="row.id">
            <td class="mono">{{ row.ticket_number }}</td>
            <td>{{ row.student_name }}</td>
            <td>{{ row.type }}</td>
            <td>{{ row.location }}</td>
            <td>{{ row.description }}</td>
            <td>
              <span class="tag" :class="statusClass(row.status)">{{ row.status }}</span>
            </td>
            <td class="mono">{{ row.created_at }}</td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { workorderApi } from '../api/index.js'

const stats = ref([
  { label: '待处理', value: 0, color: '#D97706' },
  { label: '处理中', value: 0, color: '#2563EB' },
  { label: '已完成', value: 0, color: '#059669' },
  { label: '总工单', value: 0, color: '#0F172A' }
])

const rows = ref([])

function statusClass(status) {
  const map = { '待处理': 'pending', '处理中': 'processing', '已完成': 'done', '已驳回': 'reject' }
  return map[status] || 'pending'
}

async function loadData() {
  try {
    const [statData, listData] = await Promise.all([
      workorderApi.stats(),
      workorderApi.list()
    ])
    stats.value = [
      { label: '待处理', value: statData.pending, color: '#D97706' },
      { label: '处理中', value: statData.processing, color: '#2563EB' },
      { label: '已完成', value: statData.done, color: '#059669' },
      { label: '总工单', value: statData.total, color: '#0F172A' }
    ]
    rows.value = listData
  } catch (e) {
    console.error(e)
  }
}

onMounted(loadData)
</script>

<style scoped>
.page-wrapper {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.stats-row {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 16px;
}

.stat-card {
  background: #FFFFFF;
  border-radius: 12px;
  padding: 20px;
  box-shadow: 0 1px 3px rgba(0,0,0,0.05);
  border: 1px solid #E2E8F0;
}

.stat-value {
  font-size: 28px;
  font-weight: 700;
  margin-bottom: 4px;
}

.stat-label {
  font-size: 13px;
  color: #64748B;
}

.table-card {
  background: #FFFFFF;
  border-radius: 12px;
  border: 1px solid #E2E8F0;
  box-shadow: 0 1px 3px rgba(0,0,0,0.05);
  overflow: hidden;
}

.table-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px 20px;
  border-bottom: 1px solid #E2E8F0;
}

.table-title {
  font-size: 15px;
  font-weight: 600;
  color: #0F172A;
  margin: 0;
}

.table-action {
  padding: 6px 14px;
  border-radius: 8px;
  border: none;
  background: #2563EB;
  color: #FFFFFF;
  font-size: 13px;
  cursor: pointer;
  transition: all 0.2s;
}

.table-action:hover {
  background: #1D4ED8;
}

.data-table {
  width: 100%;
  border-collapse: collapse;
  font-size: 13px;
}

.data-table thead th {
  background: #F8FAFC;
  padding: 10px 14px;
  text-align: left;
  font-weight: 500;
  color: #475569;
  border-bottom: 1px solid #E2E8F0;
}

.data-table tbody td {
  padding: 12px 14px;
  color: #334155;
  border-bottom: 1px solid #F1F5F9;
}

.data-table tbody tr:hover {
  background: #F8FAFC;
}

.mono {
  font-family: var(--font-mono);
  font-size: 12px;
}

.tag {
  display: inline-block;
  padding: 2px 8px;
  border-radius: 6px;
  font-size: 12px;
  font-weight: 500;
}

.tag.pending {
  background: #FEF3C7;
  color: #B45309;
}

.tag.processing {
  background: #DBEAFE;
  color: #1D4ED8;
}

.tag.done {
  background: #D1FAE5;
  color: #047857;
}

.tag.reject {
  background: #FEE2E2;
  color: #B91C1C;
}
</style>
