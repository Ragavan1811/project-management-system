import { NavLink } from 'react-router-dom'
import { getCurrentUser } from '../api/client'

export function SubBar() {
  const user = getCurrentUser()
  const boardTo = user?.role === 'manager' ? '/manager-dashboard' : '/employee-dashboard'

  return (
    <nav className="subBar" aria-label="Workspace">
      <div className="subBar__inner">
        <NavLink
          className={({ isActive }) => `subBar__link ${isActive ? 'is-active' : ''}`}
          to="/dashboard"
          end
        >
          <span className="subBar__icon" aria-hidden>
            ◎
          </span>
          Insights
        </NavLink>
        <NavLink
          className={({ isActive }) => `subBar__link ${isActive ? 'is-active' : ''}`}
          to={boardTo}
        >
          <span className="subBar__icon" aria-hidden>
            ▤
          </span>
          Board
        </NavLink>
      </div>
    </nav>
  )
}
