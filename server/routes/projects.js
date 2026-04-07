import { Router } from 'express'
import { Project } from '../models/Project.js'
import { Task } from '../models/Task.js'
import { requireAuth, loadUser, managerOnly } from '../middleware/auth.js'

const router = Router()

router.use(requireAuth, loadUser)

router.get('/', async (_req, res) => {
  try {
    const list = await Project.find().sort({ name: 1 }).lean()
    res.json(
      list.map((p) => ({
        id: p._id.toString(),
        name: p.name,
        color: p.color,
        isDefault: !!p.isDefault,
        createdAt: p.createdAt,
      })),
    )
  } catch (e) {
    console.error(e)
    res.status(500).json({ error: 'Failed to list projects' })
  }
})

router.post('/', managerOnly, async (req, res) => {
  try {
    const { name, color } = req.body || {}
    if (!name?.trim() || !color) {
      return res.status(400).json({ error: 'name and color required' })
    }
    const p = await Project.create({
      name: name.trim(),
      color,
      isDefault: false,
      createdAt: Date.now(),
    })
    res.status(201).json({
      id: p._id.toString(),
      name: p.name,
      color: p.color,
      isDefault: false,
      createdAt: p.createdAt,
    })
  } catch (e) {
    console.error(e)
    res.status(500).json({ error: 'Failed to create project' })
  }
})

router.delete('/:id', managerOnly, async (req, res) => {
  try {
    const { id } = req.params
    const p = await Project.findById(id)
    if (!p) return res.status(404).json({ error: 'Not found' })
    if (p.isDefault) {
      return res.status(400).json({ error: 'Cannot delete the default project' })
    }
    const defaultProject = await Project.findOne({ isDefault: true })
    if (!defaultProject) {
      return res.status(500).json({ error: 'No default project' })
    }
    await Task.updateMany({ projectId: p._id }, { projectId: defaultProject._id })
    await Project.deleteOne({ _id: p._id })
    res.json({ ok: true })
  } catch (e) {
    console.error(e)
    res.status(500).json({ error: 'Failed to delete project' })
  }
})

export default router
