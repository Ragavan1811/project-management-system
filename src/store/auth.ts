export type UserRole = 'employee' | 'manager'

export type CurrentUser = {
  id: string
  name: string
  email: string
  role: UserRole
}

export const DEMO_HINTS = [
  { role: 'manager' as const, email: 'manager@pms.com', password: 'manager123' },
  { role: 'employee' as const, email: 'employee@pms.com', password: 'employee123' },
]

/** SPA path after login / for role-guard redirects. */
export function dashboardPathForRole(role: UserRole): '/manager-dashboard' | '/employee-dashboard' {
  return role === 'manager' ? '/manager-dashboard' : '/employee-dashboard'
}
