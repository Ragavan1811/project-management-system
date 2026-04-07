import { useEffect, useState } from 'react'
import type { CurrentUser } from '../store/auth'
import type { Project } from '../store/projects'
import { deleteTaskApi, updateTaskApi } from '../api/tasks'
import type { TaskItem, TaskPriority, TaskStatus } from '../store/tasks'

export function TaskModal({
  user,
  isManager,
  task,
  projects,
  onClose,
  onDeleted,
  onSaved,
}: {
  user: CurrentUser
  isManager: boolean
  task: TaskItem | null
  projects: Project[]
  onClose: () => void
  onDeleted?: () => void
  onSaved?: () => void
}) {
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [projectId, setProjectId] = useState('')
  const [priority, setPriority] = useState<TaskPriority>('medium')
  const [status, setStatus] = useState<TaskStatus>('todo')
  const [dueDate, setDueDate] = useState('')
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (!task) return
    setTitle(task.title)
    setDescription(task.description ?? '')
    setProjectId(task.projectId)
    setPriority(task.priority)
    setStatus(task.status)
    setDueDate(task.dueDate ?? '')
  }, [task])

  useEffect(() => {
    if (!task) return
    const onKey = (e: KeyboardEvent) => (e.key === 'Escape' ? onClose() : null)
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose, task])

  if (!task) return null

  return (
    <div className="modalBackdrop" role="dialog" aria-modal="true" aria-label="Task details">
      <div className="modal">
        <div className="modal__head">
          <div>
            <div className="muted small">Task</div>
            <div className="modal__title">{task.title}</div>
          </div>
          <button className="btn btn--ghost" type="button" onClick={onClose}>
            Close
          </button>
        </div>

        <div className="modal__body">
          <div className="grid">
            <label className="field">
              <span className="field__label">Title</span>
              <input value={title} onChange={(e) => setTitle(e.target.value)} disabled={!isManager} />
            </label>
            <label className="field">
              <span className="field__label">Project</span>
              <select value={projectId} onChange={(e) => setProjectId(e.target.value)} disabled={!isManager}>
                {projects.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <label className="field">
            <span className="field__label">Description</span>
            <textarea
              className="textarea"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              disabled={!isManager}
              rows={4}
            />
          </label>

          <div className="grid">
            <label className="field">
              <span className="field__label">Priority</span>
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value as TaskPriority)}
                disabled={!isManager}
              >
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
              </select>
            </label>
            <label className="field">
              <span className="field__label">Status (completion)</span>
              <select value={status} onChange={(e) => setStatus(e.target.value as TaskStatus)}>
                <option value="todo">To do</option>
                <option value="in_progress">In progress</option>
                <option value="done">Done</option>
              </select>
            </label>
            <label className="field">
              <span className="field__label">Due date</span>
              <input
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                disabled={!isManager}
              />
            </label>
          </div>

          <div className="muted small">
            Created by <b>{task.createdByRole}</b> ({task.createdByEmail}) · You are {user.name}
          </div>
          {!isManager ? (
            <p className="muted small" style={{ marginTop: '0.75rem' }}>
              You can update <strong>status</strong> only. Ask a manager to change title, project, priority, or due date.
            </p>
          ) : null}
        </div>

        <div className="modal__foot">
          <div className="row">
            {isManager ? (
              <>
                <button
                  className="btn btn--primary"
                  type="button"
                  disabled={saving}
                  onClick={async () => {
                    setSaving(true)
                    try {
                      await updateTaskApi(task.id, {
                        title,
                        description,
                        projectId,
                        priority,
                        status,
                        dueDate: dueDate ? dueDate : null,
                      })
                      onSaved?.()
                      onClose()
                    } finally {
                      setSaving(false)
                    }
                  }}
                >
                  {saving ? 'Saving…' : 'Save changes'}
                </button>
                <button
                  className="btn btn--danger"
                  type="button"
                  disabled={saving}
                  onClick={async () => {
                    setSaving(true)
                    try {
                      await deleteTaskApi(task.id)
                      onDeleted?.()
                      onClose()
                    } finally {
                      setSaving(false)
                    }
                  }}
                >
                  Delete task
                </button>
              </>
            ) : (
              <button
                className="btn btn--primary"
                type="button"
                disabled={saving}
                onClick={async () => {
                  setSaving(true)
                  try {
                    await updateTaskApi(task.id, { status })
                    onSaved?.()
                    onClose()
                  } finally {
                    setSaving(false)
                  }
                }}
              >
                {saving ? 'Saving…' : 'Save status'}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
