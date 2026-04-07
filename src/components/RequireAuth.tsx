import type { ReactNode } from 'react'
import { Navigate } from 'react-router-dom'
import { getCurrentUser } from '../api/client'
import { dashboardPathForRole, type UserRole } from '../store/auth'

export function RequireAuth({ allow, children }: { allow: UserRole[]; children: ReactNode }) {
  const user = getCurrentUser()
  if (!user) return <Navigate to="/login" replace />
  if (!allow.includes(user.role))
    return <Navigate to={dashboardPathForRole(user.role)} replace />
  return children
}
