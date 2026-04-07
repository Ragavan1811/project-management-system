import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { loginApi, getCurrentUser } from '../api/client'
import { DEMO_HINTS, dashboardPathForRole } from '../store/auth'

export function LoginPage() {
  const nav = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string>('')
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    const user = getCurrentUser()
    if (user) nav(dashboardPathForRole(user.role), { replace: true })
  }, [nav])

  return (
    <div className="loginLayout">
      <div className="loginLayout__hero" aria-hidden>
        <div className="loginLayout__glow" />
        <div className="loginLayout__copy">
          <p className="loginLayout__eyebrow">Project management</p>
          <h1 className="loginLayout__headline">Ship work with clarity.</h1>
          <p className="loginLayout__sub">
            Managers and employees — live data in MongoDB with rich insights.
          </p>
        </div>
      </div>

      <main className="loginLayout__panel">
        <div className="authCard">
          <div className="authCard__header">
            <div className="brandMark">PMS</div>
            <div>
              <h1 className="authTitle">Welcome back</h1>
              <p className="muted">Sign in with a demo account.</p>
            </div>
          </div>

          <form
            className="authCard__body"
            onSubmit={async (e) => {
              e.preventDefault()
              const cleaned = email.trim()
              if (!cleaned) return
              setLoading(true)
              setError('')
              try {
                const { user } = await loginApi({ email: cleaned, password })
                nav(dashboardPathForRole(user.role), { replace: true })
              } catch (err) {
                setError(err instanceof Error ? err.message : 'Login failed')
              } finally {
                setLoading(false)
              }
            }}
          >
            <label className="field">
              <span className="field__label">Email</span>
              <input
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                autoComplete="email"
                inputMode="email"
              />
            </label>

            <label className="field">
              <span className="field__label">Password</span>
              <input
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                type="password"
                autoComplete="current-password"
              />
            </label>

            <button className="btn btn--primary btn--full" type="submit" disabled={loading}>
              {loading ? 'Signing in…' : 'Continue'}
            </button>

            {error ? <div className="alert alert--error">{error}</div> : null}

            <div className="authHints">
              <div className="muted small authHints__title">Demo credentials</div>
              <ul className="authHints__list">
                {DEMO_HINTS.map((u) => (
                  <li key={`${u.role}-${u.email}`}>
                    <code>{u.role}</code> {u.email} · <code>{u.password}</code>
                  </li>
                ))}
              </ul>
            </div>
          </form>
        </div>
      </main>
    </div>
  )
}
