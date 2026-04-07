import { Navigate } from 'react-router-dom'
import { getCurrentUser } from '../api/client'
import { AppShell } from '../components/AppShell'
import { KanbanBoard } from '../components/KanbanBoard'
import { ProjectManager } from '../components/ProjectManager'

export function EmployeePage() {
  const user = getCurrentUser()
  if (!user) return <Navigate to="/login" replace />

  return (
    <AppShell>
      <main className="shell">
        <section className="pageHero">
          <span className="pageHero__badge">Employee workspace</span>
          <h1 className="pageTitle">Your tasks</h1>
          <p className="pageHero__lead muted">
            Add tasks, drag cards to update completion status, and track progress. Managers handle project setup and full edits.
          </p>
        </section>
        <div className="stack">
          <ProjectManager canManage={false} />
          <KanbanBoard user={user} isManager={false} />
        </div>
      </main>
    </AppShell>
  )
}
