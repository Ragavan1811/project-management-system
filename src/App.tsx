import { useEffect, useState } from 'react'
import { Navigate, Route, Routes } from 'react-router-dom'
import { clearAuth, fetchMe, getAuth, getCurrentUser, setAuth } from './api/client'
import './App.css'
import { RequireAuth } from './components/RequireAuth'
import { DashboardPage } from './pages/DashboardPage'
import { EmployeePage } from './pages/EmployeePage'
import { LoginPage } from './pages/LoginPage'
import { ManagerPage } from './pages/ManagerPage'
import { dashboardPathForRole } from './store/auth'

function App() {
  const [, setTick] = useState(0)

  useEffect(() => {
    const a = getAuth()
    if (a?.token) {
      fetchMe()
        .then((user) => setAuth({ token: a.token, user }))
        .catch(() => clearAuth())
        .finally(() => setTick((x) => x + 1))
    }
    const onAuth = () => setTick((x) => x + 1)
    window.addEventListener('pms-auth-changed', onAuth)
    return () => window.removeEventListener('pms-auth-changed', onAuth)
  }, [])

  const user = getCurrentUser()

  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />

      <Route path="/manager" element={<Navigate to="/manager-dashboard" replace />} />
      <Route path="/employee" element={<Navigate to="/employee-dashboard" replace />} />

      <Route
        path="/dashboard"
        element={
          <RequireAuth allow={['employee', 'manager']}>
            <DashboardPage />
          </RequireAuth>
        }
      />

      <Route
        path="/employee-dashboard"
        element={
          <RequireAuth allow={['employee']}>
            <EmployeePage />
          </RequireAuth>
        }
      />

      <Route
        path="/manager-dashboard"
        element={
          <RequireAuth allow={['manager']}>
            <ManagerPage />
          </RequireAuth>
        }
      />

      <Route
        path="/"
        element={
          <Navigate to={user ? dashboardPathForRole(user.role) : '/login'} replace />
        }
      />

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}

export default App
