import { Router } from 'express'
import { User, hashPassword, verifyPassword } from '../models/User.js'
import { signToken, requireAuth } from '../middleware/auth.js'

const router = Router()

/** POST /api/auth/register */
router.post('/register', async (req, res) => {
  try {
    const { name, email, password, role } = req.body || {}
    if (!name || !email || !password || !role) {
      return res.status(400).json({ error: 'name, email, password, and role are required' })
    }
    if (role !== 'manager' && role !== 'employee') {
      return res.status(400).json({ error: 'role must be manager or employee' })
    }
    const emailNorm = String(email).trim().toLowerCase()
    const exists = await User.findOne({ email: emailNorm })
    if (exists) {
      return res.status(409).json({ error: 'Email already registered' })
    }
    const passwordHash = await hashPassword(String(password))
    const user = await User.create({
      name: String(name).trim(),
      email: emailNorm,
      passwordHash,
      role,
    })
    const token = signToken(user._id.toString())
    res.status(201).json({
      token,
      user: {
        id: user._id.toString(),
        name: user.name,
        email: user.email,
        role: user.role,
      },
    })
  } catch (e) {
    console.error(e)
    res.status(500).json({ error: 'Registration failed' })
  }
})

/**
 * POST /api/auth/login
 * Verifies email + password; role comes from the database (not the client).
 */
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body || {}
    if (!email || !password) {
      return res.status(400).json({ error: 'email and password are required' })
    }
    const user = await User.findOne({ email: String(email).trim().toLowerCase() })
    if (!user) {
      return res.status(401).json({ error: 'Invalid email or password' })
    }
    const ok = await verifyPassword(password, user.passwordHash)
    if (!ok) {
      return res.status(401).json({ error: 'Invalid email or password' })
    }
    const token = signToken(user._id.toString())
    res.json({
      token,
      user: {
        id: user._id.toString(),
        name: user.name,
        email: user.email,
        role: user.role,
      },
    })
  } catch (e) {
    console.error(e)
    res.status(500).json({ error: 'Login failed' })
  }
})

router.get('/me', requireAuth, async (req, res) => {
  try {
    const user = await User.findById(req.userId).lean()
    if (!user) return res.status(401).json({ error: 'User not found' })
    res.json({
      id: user._id.toString(),
      name: user.name,
      email: user.email,
      role: user.role,
    })
  } catch (e) {
    console.error(e)
    res.status(500).json({ error: 'Failed' })
  }
})

export default router
