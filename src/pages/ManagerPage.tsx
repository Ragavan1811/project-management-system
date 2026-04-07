import { Navigate } from 'react-router-dom'
import { getCurrentUser } from '../api/client'
import { AppShell } from '../components/AppShell'
import { KanbanBoard } from '../components/KanbanBoard'
import { ProjectManager } from '../components/ProjectManager'

export function ManagerPage() {
  const user = getCurrentUser()
  if (!user) return <Navigate to="/login" replace />

  return (
    <AppShell>
      <main className="shell">
        <section className="pageHero">
          <span className="pageHero__badge">Manager workspace</span>
          <h1 className="pageTitle">Run the board</h1>
          <p className="pageHero__lead muted">
            Full control: projects, task details, and deletions. Data syncs to MongoDB.
          </p>
        </section>
        <div className="stack">
          <ProjectManager canManage />
          <KanbanBoard user={user} isManager />
        </div>
      </main>
    </AppShell>
  )
}
