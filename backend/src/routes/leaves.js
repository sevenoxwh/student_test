import { Router } from 'express'
import { queryAll, run } from '../db/index.js'

const router = Router()

router.get('/', (req, res) => {
  const rows = queryAll(`
    SELECT l.*, s.name as student_name, s.student_id as student_code
    FROM leave_requests l
    JOIN students s ON l.student_id = s.id
    ORDER BY l.created_at DESC
    LIMIT 100
  `)
  res.json(rows)
})

router.get('/stats', (req, res) => {
  const pending = queryAll("SELECT COUNT(*) as c FROM leave_requests WHERE status = '审批中'")[0].c
  const approved = queryAll("SELECT COUNT(*) as c FROM leave_requests WHERE status = '已通过'")[0].c
  const rejected = queryAll("SELECT COUNT(*) as c FROM leave_requests WHERE status = '已驳回'")[0].c
  const total = queryAll('SELECT COUNT(*) as c FROM leave_requests')[0].c
  res.json({ pending, approved, rejected, total })
})

router.post('/', (req, res) => {
  const { student_id, type, start_date, end_date, reason, destination } = req.body
  run(
    'INSERT INTO leave_requests (student_id, type, start_date, end_date, reason, destination, status, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, datetime("now"))',
    [student_id, type, start_date, end_date, reason, destination || '', '审批中']
  )
  res.json({ success: true })
})

export default router
