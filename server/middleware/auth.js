import jwt from 'jsonwebtoken'
import { User } from '../models/User.js'

const JWT_SECRET = process.env.JWT_SECRET || 'pms-dev-secret-change-me'

export function signToken(userId) {
  return jwt.sign({ sub: userId }, JWT_SECRET, { expiresIn: '7d' })
}

export function verifyToken(token) {
  return jwt.verify(token, JWT_SECRET)
}

export function requireAuth(req, res, next) {
  const h = req.headers.authorization
  if (!h?.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Unauthorized' })
  }
  try {
    const payload = verifyToken(h.slice(7))
    req.userId = payload.sub
    next()
  } catch {
    return res.status(401).json({ error: 'Invalid or expired token' })
  }
}

export async function loadUser(req, res, next) {
  try {
    const user = await User.findById(req.userId).lean()
    if (!user) return res.status(401).json({ error: 'User not found' })
    req.user = {
      id: user._id.toString(),
      role: user.role,
      name: user.name,
      email: user.email,
    }
    next()
  } catch {
    return res.status(500).json({ error: 'Failed' })
  }
}

/** Only users with role `manager` may proceed. */
export function managerOnly(req, res, next) {
  if (req.user?.role !== 'manager') {
    return res.status(403).json({ error: 'Manager role required' })
  }
  next()
}

/** Only users with role `employee` may proceed. */
export function employeeOnly(req, res, next) {
  if (req.user?.role !== 'employee') {
    return res.status(403).json({ error: 'Employee role required' })
  }
  next()
}

/** @deprecated Use managerOnly */
export const requireManager = managerOnly
