import express from 'express'
import cors from 'cors'
import { initDb } from './db/index.js'
import authRoutes from './routes/auth.js'
import workorderRoutes from './routes/workorders.js'
import checkinRoutes from './routes/checkins.js'
import leaveRoutes from './routes/leaves.js'
import dormRoutes from './routes/dorms.js'
import noticeRoutes from './routes/notices.js'
import aiRoutes from './routes/ai.js'

const app = express()
const PORT = process.env.PORT || 3001

app.use(cors())
app.use(express.json())

app.use('/api/auth', authRoutes)
app.use('/api/workorders', workorderRoutes)
app.use('/api/checkins', checkinRoutes)
app.use('/api/leaves', leaveRoutes)
app.use('/api/dorms', dormRoutes)
app.use('/api/notices', noticeRoutes)
app.use('/api/ai', aiRoutes)

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() })
})

app.get('/', (req, res) => {
  res.send(`
    <!DOCTYPE html>
    <html>
      <head><title>宿小管后端服务</title><meta charset="utf-8"></head>
      <body style="font-family:sans-serif;padding:40px;background:#0f172a;color:#e2e8f0;">
        <h1>宿小管 SDMS 后端服务运行中</h1>
        <p>API 地址: http://localhost:${PORT}/api</p>
        <p><a href="/api/health" style="color:#5B8DEF;">健康检查</a></p>
      </body>
    </html>
  `)
})

await initDb()

app.listen(PORT, () => {
  console.log(`SDMS Backend running on http://localhost:${PORT}`)
})
