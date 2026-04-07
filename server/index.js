import 'dotenv/config'
import express from 'express'
import cors from 'cors'
import { connectDb } from './db.js'
import { seed } from './seed.js'
import authRoutes from './routes/auth.js'
import { requireAuth, loadUser, managerOnly, employeeOnly } from './middleware/auth.js'
import projectsRoutes from './routes/projects.js'
import tasksRoutes from './routes/tasks.js'
import statsRoutes from './routes/stats.js'

const app = express()
const PORT = Number(process.env.PORT) || 4000

app.use(
  cors({
    origin: process.env.CORS_ORIGIN || true,
    credentials: true,
  }),
)
app.use(express.json())

app.get('/api/health', (_req, res) => {
  res.json({ ok: true, service: 'pms-api' })
})

app.use('/api/auth', authRoutes)

/** Protected JSON endpoints — role-based (manager vs employee). */
app.get('/api/manager-dashboard', requireAuth, loadUser, managerOnly, (req, res) => {
  res.json({
    ok: true,
    dashboard: 'manager',
    message: 'Manager dashboard data',
    user: req.user,
  })
})

app.get('/api/employee-dashboard', requireAuth, loadUser, employeeOnly, (req, res) => {
  res.json({
    ok: true,
    dashboard: 'employee',
    message: 'Employee dashboard data',
    user: req.user,
  })
})

app.use('/api/projects', projectsRoutes)
app.use('/api/tasks', tasksRoutes)
app.use('/api/stats', statsRoutes)

async function main() {
  await connectDb()
  await seed()
  app.listen(PORT, () => {
    console.log(`[pms] API http://localhost:${PORT}`)
    console.log(`[pms] Health  http://localhost:${PORT}/api/health`)
  })
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
