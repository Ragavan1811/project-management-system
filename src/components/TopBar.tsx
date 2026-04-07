import { Link, useLocation, useNavigate } from 'react-router-dom'
import { getCurrentUser, logout } from '../api/client'

export function TopBar() {
  const nav = useNavigate()
  const user = getCurrentUser()
  const loc = useLocation()
  const boardPath = user?.role === 'manager' ? '/manager-dashboard' : '/employee-dashboard'
  const onBoard =
    loc.pathname.startsWith('/employee-dashboard') || loc.pathname.startsWith('/manager-dashboard')

  return (
    <header className="topbar">
      <div className="topbar__left">
        <Link to="/dashboard" className="brand">
          <span className="brand__mark" aria-hidden />
          <span className="brand__text">
            <span className="brand__name">PMS</span>
            <span className="brand__tag">Portal</span>
          </span>
        </Link>
        <nav className="topbar__nav" aria-label="Primary">
          <Link className={loc.pathname === '/dashboard' ? 'active' : ''} to="/dashboard">
            Insights
          </Link>
          <Link className={onBoard ? 'active' : ''} to={boardPath}>
            {user?.role === 'manager' ? 'Manager board' : 'Employee board'}
          </Link>
        </nav>
      </div>
      <div className="topbar__right">
        {user ? (
          <>
            <span className="userChip" title={user.email}>
              <span className="userChip__avatar" aria-hidden>
                {user.name.slice(0, 1).toUpperCase()}
              </span>
              <span className="userChip__meta">
                <span className="userChip__name">{user.name}</span>
                <span className="userChip__role">{user.role}</span>
              </span>
            </span>
            <button
              className="btn btn--ghost"
              type="button"
              onClick={() => {
                logout()
                nav('/login', { replace: true })
              }}
            >
              Log out
            </button>
          </>
        ) : (
          <Link className="btn btn--primary btn--sm" to="/login">
            Log in
          </Link>
        )}
      </div>
    </header>
  )
}
