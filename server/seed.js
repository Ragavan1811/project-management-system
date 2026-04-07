import { User, hashPassword } from './models/User.js'
import { Project } from './models/Project.js'
import { Task } from './models/Task.js'

const DEMO = [
  { email: 'manager@pms.com', password: 'manager123', name: 'Manager', role: 'manager' },
  { email: 'employee@pms.com', password: 'employee123', name: 'Employee', role: 'employee' },
]

export async function seed() {
  await User.collection.updateMany({ role: 'host' }, { $set: { role: 'manager' } })
  await User.collection.updateMany({ role: 'client' }, { $set: { role: 'employee' } })

  for (const d of DEMO) {
    const exists = await User.findOne({ email: d.email })
    if (!exists) {
      const passwordHash = await hashPassword(d.password)
      await User.create({
        email: d.email,
        passwordHash,
        name: d.name,
        role: d.role,
      })
      console.log('[pms] Seeded user:', d.email)
    }
  }

  let count = await Project.countDocuments()
  if (count === 0) {
    const general = await Project.create({
      name: 'General',
      color: '#8b5cf6',
      isDefault: true,
      createdAt: Date.now(),
    })
    await Project.create([
      { name: 'Website', color: '#22c55e', isDefault: false, createdAt: Date.now() },
      { name: 'Mobile App', color: '#60a5fa', isDefault: false, createdAt: Date.now() },
    ])
    console.log('[pms] Seeded default projects')

    const mgr = await User.findOne({ role: 'manager' })
    if (mgr) {
      const web = await Project.findOne({ name: 'Website' })
      await Task.create([
        {
          projectId: general._id,
          title: 'Welcome to PMS',
          description: 'Tasks are stored in MongoDB.',
          status: 'done',
          priority: 'medium',
          dueDate: null,
          createdBy: mgr._id,
        },
        {
          projectId: web?._id || general._id,
          title: 'Design landing page',
          description: 'Hero + CTA sections',
          status: 'in_progress',
          priority: 'high',
          dueDate: null,
          createdBy: mgr._id,
        },
      ])
      console.log('[pms] Seeded sample tasks')
    }
  }
}
