<template>
  <div class="page-wrapper">
    <div class="table-card">
      <div class="table-header">
        <h3 class="table-title">通知中心</h3>
        <button class="table-action">+ 发布通知</button>
      </div>
      <div class="notice-list">
        <div v-for="n in notices" :key="n.id" class="notice-item">
          <div class="notice-dot" :class="{ unread: n.is_important }" />
          <div class="notice-body">
            <div class="notice-top">
              <span class="notice-title">{{ n.title }}</span>
              <span class="notice-tag" v-if="n.is_important">重要</span>
              <span class="notice-cat">{{ n.category }}</span>
            </div>
            <span class="notice-time">{{ n.date }}</span>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { noticeApi } from '../api/index.js'

const notices = ref([])

async function loadData() {
  try {
    notices.value = await noticeApi.list()
  } catch (e) {
    console.error(e)
  }
}

onMounted(loadData)
</script>

<style scoped>
.page-wrapper { display: flex; flex-direction: column; gap: 20px; }
.table-card { background: #FFFFFF; border-radius: 12px; border: 1px solid #E2E8F0; box-shadow: 0 1px 3px rgba(0,0,0,0.05); overflow: hidden; }
.table-header { display: flex; align-items: center; justify-content: space-between; padding: 16px 20px; border-bottom: 1px solid #E2E8F0; }
.table-title { font-size: 15px; font-weight: 600; color: #0F172A; margin: 0; }
.table-action { padding: 6px 14px; border-radius: 8px; border: none; background: #2563EB; color: #fff; font-size: 13px; cursor: pointer; transition: background 0.2s; }
.table-action:hover { background: #1D4ED8; }
.notice-list { padding: 8px 0; }
.notice-item { display: flex; gap: 14px; padding: 16px 20px; border-bottom: 1px solid #F1F5F9; transition: background 0.2s; }
.notice-item:hover { background: #F8FAFC; }
.notice-item:last-child { border-bottom: none; }
.notice-dot { width: 8px; height: 8px; border-radius: 50%; background: #E2E8F0; margin-top: 6px; flex-shrink: 0; }
.notice-dot.unread { background: #2563EB; box-shadow: 0 0 6px rgba(37,99,235,0.4); }
.notice-body { flex: 1; }
.notice-top { display: flex; align-items: center; gap: 10px; margin-bottom: 4px; flex-wrap: wrap; }
.notice-title { font-size: 14px; font-weight: 600; color: #0F172A; }
.notice-tag { font-size: 11px; padding: 2px 8px; border-radius: 6px; background: rgba(220,38,38,0.08); color: #DC2626; font-weight: 500; }
.notice-cat { font-size: 11px; padding: 2px 8px; border-radius: 6px; background: #F1F5F9; color: #64748B; }
.notice-time { font-size: 12px; color: #94A3B8; font-family: var(--font-mono); }
</style>
