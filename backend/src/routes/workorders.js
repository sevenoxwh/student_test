import { Router } from 'express'
import { queryAll, run } from '../db/index.js'

const router = Router()

router.get('/', (req, res) => {
  const rows = queryAll(`
    SELECT r.*, s.name as student_name, s.student_id as student_code
    FROM repair_tickets r
    JOIN students s ON r.student_id = s.id
    ORDER BY r.created_at DESC
    LIMIT 100
  `)
  res.json(rows)
})

router.get('/stats', (req, res) => {
  const pending = queryAll("SELECT COUNT(*) as c FROM repair_tickets WHERE status = '待处理'")[0].c
  const processing = queryAll("SELECT COUNT(*) as c FROM repair_tickets WHERE status = '处理中'")[0].c
  const done = queryAll("SELECT COUNT(*) as c FROM repair_tickets WHERE status = '已完成'")[0].c
  const total = queryAll('SELECT COUNT(*) as c FROM repair_tickets')[0].c
  res.json({ pending, processing, done, total })
})

router.post('/', (req, res) => {
  const { student_id, type, location, description } = req.body
  const ticketNumber = 'WO-' + Date.now()
  run(
    'INSERT INTO repair_tickets (ticket_number, student_id, type, location, description, status, priority, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, datetime("now"))',
    [ticketNumber, student_id, type, location, description, '待处理', '中']
  )
  res.json({ success: true, ticket_number: ticketNumber })
})

export default router
