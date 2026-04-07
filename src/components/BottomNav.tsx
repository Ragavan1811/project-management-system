import { NavLink } from 'react-router-dom'
import { getCurrentUser } from '../api/client'

export function BottomNav() {
  const user = getCurrentUser()
  const boardTo = user?.role === 'manager' ? '/manager-dashboard' : '/employee-dashboard'

  return (
    <nav className="bottomNav" aria-label="Mobile">
      <NavLink
        className={({ isActive }) => `bottomNav__item ${isActive ? 'is-active' : ''}`}
        to="/dashboard"
        end
      >
        <span className="bottomNav__ico">◎</span>
        <span>Insights</span>
      </NavLink>
      <NavLink
        className={({ isActive }) => `bottomNav__item ${isActive ? 'is-active' : ''}`}
        to={boardTo}
      >
        <span className="bottomNav__ico">▤</span>
        <span>Board</span>
      </NavLink>
    </nav>
  )
}
