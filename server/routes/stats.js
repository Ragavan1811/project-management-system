import { Router } from 'express'
import { Project } from '../models/Project.js'
import { Task } from '../models/Task.js'
import { requireAuth, loadUser } from '../middleware/auth.js'

const router = Router()

router.use(requireAuth, loadUser)

router.get('/overview', async (_req, res) => {
  try {
    const projects = await Project.find().sort({ name: 1 }).lean()
    const allTasks = await Task.find().lean()
    const out = []

    for (const p of projects) {
      const tasks = allTasks.filter((t) => t.projectId.toString() === p._id.toString())
      const total = tasks.length
      const done = tasks.filter((t) => t.status === 'done').length
      const todo = tasks.filter((t) => t.status === 'todo').length
      const inProgress = tasks.filter((t) => t.status === 'in_progress').length
      const completionPct = total === 0 ? 0 : Math.round((done / total) * 100)
      out.push({
        projectId: p._id.toString(),
        name: p.name,
        color: p.color,
        total,
        done,
        todo,
        inProgress,
        completionPct,
      })
    }

    const overall = {
      total: allTasks.length,
      done: allTasks.filter((t) => t.status === 'done').length,
      todo: allTasks.filter((t) => t.status === 'todo').length,
      inProgress: allTasks.filter((t) => t.status === 'in_progress').length,
    }
    overall.completionPct =
      overall.total === 0 ? 0 : Math.round((overall.done / overall.total) * 100)

    const priorityBreakdown = {
      low: allTasks.filter((t) => t.priority === 'low').length,
      medium: allTasks.filter((t) => t.priority === 'medium').length,
      high: allTasks.filter((t) => t.priority === 'high').length,
    }

    const today = new Date().toISOString().slice(0, 10)
    const overdue = allTasks.filter(
      (t) => t.dueDate && t.dueDate < today && t.status !== 'done',
    ).length

    const weekAgo = Date.now() - 7 * 24 * 60 * 60 * 1000
    const recentDoneWeek = allTasks.filter(
      (t) => t.status === 'done' && t.updatedAt && new Date(t.updatedAt).getTime() >= weekAgo,
    ).length

    const weeklyCompletionTrend = []
    for (let i = 6; i >= 0; i--) {
      const d = new Date()
      d.setHours(0, 0, 0, 0)
      d.setDate(d.getDate() - i)
      const next = new Date(d)
      next.setDate(next.getDate() + 1)
      const count = allTasks.filter((t) => {
        if (t.status !== 'done' || !t.updatedAt) return false
        const u = new Date(t.updatedAt).getTime()
        return u >= d.getTime() && u < next.getTime()
      }).length
      weeklyCompletionTrend.push({
        date: d.toISOString().slice(0, 10),
        label: d.toLocaleDateString('en', { weekday: 'short', month: 'short', day: 'numeric' }),
        count,
      })
    }

    const projectStacks = projects.map((p) => {
      const tasks = allTasks.filter((t) => t.projectId.toString() === p._id.toString())
      const name = p.name
      return {
        name: name.length > 14 ? `${name.slice(0, 12)}…` : name,
        fullName: p.name,
        color: p.color,
        todo: tasks.filter((t) => t.status === 'todo').length,
        inProgress: tasks.filter((t) => t.status === 'in_progress').length,
        done: tasks.filter((t) => t.status === 'done').length,
      }
    })

    res.json({
      projects: out,
      overall,
      priorityBreakdown,
      overdue,
      recentDoneWeek,
      weeklyCompletionTrend,
      projectStacks,
    })
  } catch (e) {
    console.error(e)
    res.status(500).json({ error: 'Failed to load stats' })
  }
})

export default router
