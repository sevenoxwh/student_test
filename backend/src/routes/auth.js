import { Router } from 'express'
import { queryAll } from '../db/index.js'

const router = Router()

const users = [
  { id: '2024001001', name: '张同学', role: 'student', password: '123456' },
  { id: '2024001056', name: '李同学', role: 'student', password: '123456' },
  { id: 'HM001', name: '王阿姨', role: 'housemaster', password: '123456' },
  { id: 'HM002', name: '赵叔叔', role: 'housemaster', password: '123456' },
  { id: 'LEAD01', name: '刘处长', role: 'leader', password: '123456' }
]

router.post('/login', (req, res) => {
  const { id } = req.body
  const user = users.find(u => u.id === id)
  if (!user) {
    return res.status(401).json({ error: '用户不存在' })
  }
  res.json({
    id: user.id,
    name: user.name,
    role: user.role
  })
})

router.get('/me', (req, res) => {
  // 演示系统无需 token 验证
  res.json({ id: '2024001001', name: '张同学', role: 'student' })
})

export default router
