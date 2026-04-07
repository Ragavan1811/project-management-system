import { Router } from 'express'
import mongoose from 'mongoose'
import { Task } from '../models/Task.js'
import { User } from '../models/User.js'
import { Project } from '../models/Project.js'
import { requireAuth, loadUser, managerOnly } from '../middleware/auth.js'

const router = Router()

router.use(requireAuth, loadUser)

function serializeTask(task, creator) {
  const u = creator || {}
  return {
    id: task._id.toString(),
    title: task.title,
    description: task.description || '',
    projectId: task.projectId.toString(),
    priority: task.priority,
    dueDate: task.dueDate ?? null,
    status: task.status,
    createdByRole: u.role,
    createdByEmail: u.email,
    createdAt: task.createdAt ? new Date(task.createdAt).getTime() : Date.now(),
    updatedAt: task.updatedAt ? new Date(task.updatedAt).getTime() : Date.now(),
  }
}

router.get('/', async (_req, res) => {
  try {
    const tasks = await Task.find().sort({ updatedAt: -1 }).lean()
    const userIds = [...new Set(tasks.map((t) => t.createdBy.toString()))]
    const users = await User.find({ _id: { $in: userIds } }).lean()
    const byId = Object.fromEntries(users.map((u) => [u._id.toString(), u]))
    res.json(
      tasks.map((t) => serializeTask(t, byId[t.createdBy.toString()])),
    )
  } catch (e) {
    console.error(e)
    res.status(500).json({ error: 'Failed to list tasks' })
  }
})

router.post('/', async (req, res) => {
  try {
    const { title, description, projectId, priority, dueDate } = req.body || {}
    if (!title?.trim()) {
      return res.status(400).json({ error: 'title required' })
    }
    if (!projectId || !mongoose.isValidObjectId(projectId)) {
      return res.status(400).json({ error: 'valid projectId required' })
    }
    const project = await Project.findById(projectId)
    if (!project) return res.status(400).json({ error: 'Project not found' })

    const task = await Task.create({
      title: title.trim(),
      description: String(description || '').trim(),
      projectId: project._id,
      priority: priority || 'medium',
      dueDate: dueDate || null,
      status: 'todo',
      createdBy: req.userId,
    })
    const creator = await User.findById(req.userId).lean()
    res.status(201).json(serializeTask(task.toObject(), creator))
  } catch (e) {
    console.error(e)
    res.status(500).json({ error: 'Failed to create task' })
  }
})

router.patch('/:id', async (req, res) => {
  try {
    const { id } = req.params
    const task = await Task.findById(id)
    if (!task) return res.status(404).json({ error: 'Not found' })

    const patch = req.body || {}

    if (req.user.role === 'employee') {
      if (patch.status == null) {
        return res.status(400).json({ error: 'Employees can only update completion status' })
      }
      const allowed = ['todo', 'in_progress', 'done']
      if (!allowed.includes(patch.status)) {
        return res.status(400).json({ error: 'Invalid status' })
      }
      task.status = patch.status
      await task.save()
      const creator = await User.findById(task.createdBy).lean()
      return res.json(serializeTask(task.toObject(), creator))
    }

    if (req.user.role !== 'manager') {
      return res.status(403).json({ error: 'Not allowed' })
    }

    if (patch.title != null) task.title = String(patch.title).trim()
    if (patch.description != null) task.description = String(patch.description).trim()
    if (patch.status != null) task.status = patch.status
    if (patch.priority != null) task.priority = patch.priority
    if (patch.dueDate !== undefined) task.dueDate = patch.dueDate || null
    if (patch.projectId != null && mongoose.isValidObjectId(patch.projectId)) {
      const p = await Project.findById(patch.projectId)
      if (p) task.projectId = p._id
    }
    await task.save()
    const creator = await User.findById(task.createdBy).lean()
    res.json(serializeTask(task.toObject(), creator))
  } catch (e) {
    console.error(e)
    res.status(500).json({ error: 'Failed to update task' })
  }
})

router.delete('/:id', managerOnly, async (req, res) => {
  try {
    const { id } = req.params
    const r = await Task.deleteOne({ _id: id })
    if (r.deletedCount === 0) return res.status(404).json({ error: 'Not found' })
    res.json({ ok: true })
  } catch (e) {
    console.error(e)
    res.status(500).json({ error: 'Failed to delete task' })
  }
})

export default router
