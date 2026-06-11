import { Router } from 'express'
import { queryAll } from '../db/index.js'

const router = Router()

router.get('/', (req, res) => {
  const rows = queryAll(`
    SELECT r.*, b.name as building_name,
      (SELECT COUNT(*) FROM students s WHERE s.room_id = r.id) as occupied
    FROM rooms r
    JOIN buildings b ON r.building_id = b.id
    ORDER BY r.building_id, r.floor, r.room_number
    LIMIT 100
  `)
  res.json(rows)
})

router.get('/stats', (req, res) => {
  const total = queryAll('SELECT COUNT(*) as c FROM rooms')[0].c
  const full = queryAll(`
    SELECT COUNT(*) as c FROM rooms r
    WHERE (SELECT COUNT(*) FROM students s WHERE s.room_id = r.id) >= r.capacity
  `)[0].c
  const available = queryAll(`
    SELECT COUNT(*) as c FROM rooms r
    WHERE (SELECT COUNT(*) FROM students s WHERE s.room_id = r.id) > 0
    AND (SELECT COUNT(*) FROM students s WHERE s.room_id = r.id) < r.capacity
  `)[0].c
  const empty = queryAll(`
    SELECT COUNT(*) as c FROM rooms r
    WHERE (SELECT COUNT(*) FROM students s WHERE s.room_id = r.id) = 0
  `)[0].c
  res.json({ total, full, available, empty })
})

export default router
