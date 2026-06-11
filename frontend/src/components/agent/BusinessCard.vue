<template>
  <div class="biz-card">
    <div class="biz-header">
      <div class="biz-icon-wrap" :style="{ color: color }">
        <component :is="iconComponent" class="biz-icon" />
      </div>
      <span class="biz-title">{{ title }}</span>
    </div>
    <div class="biz-list">
      <div v-for="(item, i) in items" :key="i" class="biz-item" @click="$emit('clickItem', item)">
        <div class="biz-item-main">
          <span class="biz-item-label">{{ item.label }}</span>
          <span v-if="item.status" class="biz-item-status" :class="statusClass(item.status)">
            {{ item.status }}
          </span>
        </div>
        <span v-if="item.time" class="biz-item-time">{{ item.time }}</span>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { Wrench, ClipboardCheck, BookOpen, Bell } from 'lucide-vue-next'

const props = defineProps({
  title: String,
  items: Array,
  icon: String,
  color: String
})

defineEmits(['clickItem'])

const iconMap = { Wrench, ClipboardCheck, BookOpen, Bell }
const iconComponent = computed(() => iconMap[props.icon] || Wrench)

function statusClass(s) {
  const map = {
    '待处理': 'status-warn',
    '处理中': 'status-info',
    '已完成': 'status-success',
    '已签到': 'status-success',
    '缺勤': 'status-danger',
    '重点': 'status-danger',
    '必读': 'status-warn',
    '安全': 'status-success',
    '重要': 'status-danger'
  }
  return map[s] || ''
}
</script>

<style scoped>
.biz-card {
  background: #E0E5EC;
  border-radius: 16px;
  padding: 16px;
  box-shadow: 6px 6px 12px #b8b9be, -6px -6px 12px #ffffff;
}

.biz-header {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 12px;
}

.biz-icon-wrap {
  width: 32px;
  height: 32px;
  border-radius: 10px;
  background: #E0E5EC;
  box-shadow: 4px 4px 8px #b8b9be, -4px -4px 8px #ffffff;
  display: flex;
  align-items: center;
  justify-content: center;
}

.biz-icon {
  width: 16px;
  height: 16px;
}

.biz-title {
  font-size: 14px;
  font-weight: 600;
  color: #4A5568;
}

.biz-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.biz-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 10px 12px;
  border-radius: 12px;
  background: #E0E5EC;
  box-shadow: inset 3px 3px 6px #b8b9be, inset -3px -3px 6px #ffffff;
  cursor: pointer;
  transition: all 0.2s ease;
}

.biz-item:hover {
  box-shadow: inset 1px 1px 3px #b8b9be, inset -1px -1px 3px #ffffff;
  transform: translateY(-1px);
}

.biz-item-main {
  display: flex;
  align-items: center;
  gap: 8px;
}

.biz-item-label {
  font-size: 13px;
  color: #4A5568;
}

.biz-item-status {
  font-size: 11px;
  padding: 2px 8px;
  border-radius: 8px;
  font-weight: 500;
}

.status-success {
  background: rgba(111, 207, 151, 0.15);
  color: #27AE60;
}

.status-warn {
  background: rgba(242, 201, 76, 0.15);
  color: #D4A017;
}

.status-danger {
  background: rgba(235, 87, 87, 0.12);
  color: #EB5757;
}

.status-info {
  background: rgba(91, 141, 239, 0.12);
  color: #5B8DEF;
}

.biz-item-time {
  font-size: 11px;
  color: #A0AEC0;
  font-family: var(--font-mono);
}
</style>
