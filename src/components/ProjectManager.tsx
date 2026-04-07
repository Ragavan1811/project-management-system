import { motion } from 'framer-motion'
import { useCallback, useEffect, useState, type CSSProperties } from 'react'
import { createProjectApi, deleteProjectApi, fetchProjects } from '../api/projects'
import type { Project } from '../store/projects'

export function ProjectManager({ canManage }: { canManage: boolean }) {
  const [projects, setProjects] = useState<Project[]>([])
  const [name, setName] = useState('')
  const [color, setColor] = useState('#8b5cf6')

  const load = useCallback(async () => {
    try {
      setProjects(await fetchProjects())
    } catch {
      setProjects([])
    }
  }, [])

  useEffect(() => {
    void (async () => {
      await load()
    })()
  }, [load])

  useEffect(() => {
    const onRefresh = () => load()
    window.addEventListener('pms-data-refresh', onRefresh)
    return () => window.removeEventListener('pms-data-refresh', onRefresh)
  }, [load])

  return (
    <motion.section
      className="card card--elevated"
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
    >
      <div className="card__header">
        <div>
          <h2 className="card__title">Projects</h2>
          <p className="muted">Group tasks by project.</p>
        </div>
      </div>

      {canManage ? (
        <form
          className="card__body"
          onSubmit={async (e) => {
            e.preventDefault()
            if (!name.trim()) return
            try {
              await createProjectApi({ name, color })
              setName('')
              await load()
            } catch {
              /* */
            }
          }}
        >
          <div className="grid">
            <label className="field">
              <span className="field__label">Project name</span>
              <input value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g., Admin Dashboard" />
            </label>
            <label className="field">
              <span className="field__label">Color</span>
              <input type="color" value={color} onChange={(e) => setColor(e.target.value)} />
            </label>
          </div>
          <div className="row row--end" style={{ marginTop: 12 }}>
            <button className="btn btn--primary btn--sm" type="submit">
              Add project
            </button>
          </div>
        </form>
      ) : (
        <div className="card__body">
          <p className="muted small">Only hosts can add or remove projects.</p>
        </div>
      )}

      <div className="tableWrap">
        <table className="table">
          <thead>
            <tr>
              <th>Project</th>
              <th>Color</th>
              <th aria-label="Actions" />
            </tr>
          </thead>
          <tbody>
            {projects.map((p) => (
              <tr key={p.id}>
                <td>
                  <span className="projectBadge" style={{ '--p': p.color } as CSSProperties}>
                    {p.name}
                  </span>
                  {p.isDefault ? <span className="muted small"> Default</span> : null}
                </td>
                <td className="muted small">{p.color}</td>
                <td className="actions">
                  {canManage && !p.isDefault ? (
                    <button
                      className="btn btn--danger btn--sm"
                      type="button"
                      onClick={async () => {
                        try {
                          await deleteProjectApi(p.id)
                          await load()
                        } catch {
                          /* */
                        }
                      }}
                    >
                      Delete
                    </button>
                  ) : (
                    <span className="muted small">—</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </motion.section>
  )
}
