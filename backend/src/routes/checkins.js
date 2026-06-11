import { Router } from 'express'
import { queryAll } from '../db/index.js'

const router = Router()

router.get('/', (req, res) => {
  const rows = queryAll(`
    SELECT a.*, b.name as building_name, r.room_number
    FROM attendance_records a
    JOIN rooms r ON a.room_id = r.id
    JOIN buildings b ON a.building_id = b.id
    ORDER BY a.date DESC, a.check_time DESC
    LIMIT 100
  `)
  res.json(rows)
})

router.get('/stats', (req, res) => {
  const today = new Date().toISOString().slice(0, 10)
  const total = queryAll('SELECT COUNT(*) as c FROM rooms')[0].c
  const normal = queryAll(`SELECT COUNT(*) as c FROM attendance_records WHERE date = '${today}' AND status = '在寝'`)[0].c
  const absent = queryAll(`SELECT COUNT(*) as c FROM attendance_records WHERE date = '${today}' AND status = '缺勤'`)[0].c
  const leave = queryAll(`SELECT COUNT(*) as c FROM attendance_records WHERE date = '${today}' AND status = '请假'`)[0].c
  res.json({ total, normal, absent, leave })
})

export default router
