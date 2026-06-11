import { Router } from 'express'

const router = Router()

const mockNotices = [
  { id: 1, title: '关于端午节放假安排的通知', category: '通知公告', date: '2025-05-28', is_important: 1 },
  { id: 2, title: '宿舍夏季用电安全提醒', category: '安全提示', date: '2025-05-25', is_important: 1 },
  { id: 3, title: '本周六晚停电检修通知', category: '物业通知', date: '2025-05-20', is_important: 0 },
  { id: 4, title: '新宿舍网络升级完成公告', category: '物业通知', date: '2025-05-18', is_important: 0 },
  { id: 5, title: '关于规范电动车停放的通知', category: '安全提示', date: '2025-05-15', is_important: 1 },
  { id: 6, title: '2025年度优秀宿舍评选开始', category: '活动通知', date: '2025-05-12', is_important: 0 },
  { id: 7, title: '食堂夏季营业时间调整', category: '生活通知', date: '2025-05-10', is_important: 0 }
]

router.get('/', (req, res) => {
  res.json(mockNotices)
})

export default router
