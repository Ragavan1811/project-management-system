import {
  DndContext,
  PointerSensor,
  useDraggable,
  useDroppable,
  useSensor,
  useSensors,
  type DragEndEvent,
} from '@dnd-kit/core'
import { motion } from 'framer-motion'
import { useCallback, useEffect, useMemo, useState, type CSSProperties } from 'react'
import type { CurrentUser } from '../store/auth'
import type { Project } from '../store/projects'
import { fetchProjects } from '../api/projects'
import { createTaskApi, fetchTasks, updateTaskApi } from '../api/tasks'
import type { TaskItem, TaskPriority, TaskStatus } from '../store/tasks'
import { TaskModal } from './TaskModal'

const COLUMNS: { id: TaskStatus; title: string }[] = [
  { id: 'todo', title: 'To do' },
  { id: 'in_progress', title: 'In progress' },
  { id: 'done', title: 'Done' },
]

function isOverdue(task: TaskItem) {
  if (!task.dueDate) return false
  if (task.status === 'done') return false
  const today = new Date().toISOString().slice(0, 10)
  return task.dueDate < today
}

function PriorityPill({ p }: { p: TaskPriority }) {
  return <span className={`priority priority--${p}`}>{p}</span>
}

function ProjectPill({ projectId, projects }: { projectId: string; projects: Project[] }) {
  const p = projects.find((x) => x.id === projectId)
  if (!p) return <span className="muted small">—</span>
  return <span className="projectBadge" style={{ '--p': p.color } as CSSProperties}>{p.name}</span>
}

function TaskCard({
  task,
  isManager,
  projects,
  onOpen,
}: {
  task: TaskItem
  isManager: boolean
  projects: Project[]
  onOpen: () => void
}) {
  return (
    <div
      className={`kCard ${isOverdue(task) ? 'kCard--overdue' : ''}`}
      role="button"
      tabIndex={0}
      onClick={onOpen}
      onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ' ? onOpen() : null)}
      data-task-id={task.id}
    >
      <div className="kCard__top">
        <div className="kCard__title">{task.title}</div>
        <PriorityPill p={task.priority} />
      </div>
      {task.description ? <div className="kCard__desc">{task.description}</div> : null}
      <div className="kCard__meta">
        <ProjectPill projectId={task.projectId} projects={projects} />
        {task.dueDate ? (
          <span className={`due ${isOverdue(task) ? 'due--over' : ''}`}>{task.dueDate}</span>
        ) : null}
      </div>
      {isManager ? (
        <div className="muted small">Drag to move · Click to edit</div>
      ) : (
        <div className="muted small">Drag to update status · Click to change status</div>
      )}
    </div>
  )
}

export function KanbanBoard({ user, isManager }: { user: CurrentUser; isManager: boolean }) {
  const [tasks, setTasks] = useState<TaskItem[]>([])
  const [projects, setProjects] = useState<Project[]>([])
  const [query, setQuery] = useState('')
  const [filterProjectId, setFilterProjectId] = useState<string>('all')
  const [activeTask, setActiveTask] = useState<TaskItem | null>(null)

  const [newTitle, setNewTitle] = useState('')
  const [newProjectId, setNewProjectId] = useState('')
  const [newPriority, setNewPriority] = useState<TaskPriority>('medium')
  const [newDue, setNewDue] = useState('')

  const loadAll = useCallback(async () => {
    try {
      const [t, p] = await Promise.all([fetchTasks(), fetchProjects()])
      setTasks(t)
      setProjects(p)
      setNewProjectId((prev) => {
        if (prev && p.some((x) => x.id === prev)) return prev
        const def = p.find((x) => x.isDefault)?.id ?? p[0]?.id
        return def ?? ''
      })
    } catch {
      setTasks([])
    }
  }, [])

  useEffect(() => {
    void (async () => {
      await loadAll()
    })()
  }, [loadAll])

  useEffect(() => {
    const onRefresh = () => loadAll()
    window.addEventListener('pms-data-refresh', onRefresh)
    return () => window.removeEventListener('pms-data-refresh', onRefresh)
  }, [loadAll])

  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 8 } }))

  const visibleTasks = useMemo(() => {
    let list = tasks
    if (filterProjectId !== 'all') list = list.filter((t) => t.projectId === filterProjectId)
    const q = query.trim().toLowerCase()
    if (q) {
      list = list.filter((t) => t.title.toLowerCase().includes(q) || t.description.toLowerCase().includes(q))
    }
    return list
  }, [filterProjectId, query, tasks])

  const byStatus = useMemo(() => {
    const map: Record<TaskStatus, TaskItem[]> = { todo: [], in_progress: [], done: [] }
    for (const t of visibleTasks) map[t.status].push(t)
    return map
  }, [visibleTasks])

  async function onDragEnd(e: DragEndEvent) {
    const activeId = String(e.active?.id ?? '')
    const overId = e.over?.id ? String(e.over.id) : ''
    if (!activeId || !overId) return
    const nextStatus = (COLUMNS.find((c) => c.id === overId)?.id ?? null) as TaskStatus | null
    if (!nextStatus) return
    try {
      await updateTaskApi(activeId, { status: nextStatus })
      await loadAll()
    } catch {
      /* toast optional */
    }
  }

  return (
    <motion.section
      className="card card--elevated card--board"
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
    >
      <div className="card__header">
        <div>
          <h2 className="card__title">Board</h2>
          <p className="muted card__subtitle">
            {isManager
              ? 'Drag cards between columns to update status. Click a card for full edit.'
              : 'Drag cards to change completion status, or open a task to set status in the modal.'}
          </p>
        </div>
        <div className="row">
          <label className="field">
            <span className="field__label">Search</span>
            <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search tasks..." />
          </label>
          <label className="field">
            <span className="field__label">Project</span>
            <select value={filterProjectId} onChange={(e) => setFilterProjectId(e.target.value)}>
              <option value="all">All</option>
              {projects.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
          </label>
        </div>
      </div>

      <div className="quickAdd">
        <div className="quickAdd__title">New task</div>
        <form
          className="quickAdd__form"
          onSubmit={async (e) => {
            e.preventDefault()
            if (!newTitle.trim() || !newProjectId) return
            try {
              await createTaskApi({
                title: newTitle.trim(),
                description: '',
                projectId: newProjectId,
                priority: newPriority,
                dueDate: newDue ? newDue : null,
              })
              setNewTitle('')
              setNewDue('')
              await loadAll()
            } catch {
              /* */
            }
          }}
        >
          <input
            className="quickAdd__input"
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
            placeholder="What needs to be done?"
          />
          <select value={newProjectId} onChange={(e) => setNewProjectId(e.target.value)}>
            {projects.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>
          <select value={newPriority} onChange={(e) => setNewPriority(e.target.value as TaskPriority)}>
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
          </select>
          <input type="date" value={newDue} onChange={(e) => setNewDue(e.target.value)} />
          <button className="btn btn--primary btn--sm" type="submit">
            Add
          </button>
        </form>
      </div>

      <DndContext sensors={sensors} onDragEnd={onDragEnd}>
        <div className="kanban">
          {COLUMNS.map((col) => (
            <div key={col.id} className={`kCol kCol--${col.id}`}>
              <div className="kCol__head" id={`col-${col.id}`}>
                <div className="kCol__title">{col.title}</div>
                <div className="kCol__count">{byStatus[col.id].length}</div>
              </div>
              <div className="kCol__drop" data-drop={col.id}>
                <div id={col.id} className="kCol__list" />
                <div className="kCol__cards" data-droppable-id={col.id}>
                  <DroppableColumn id={col.id}>
                    {byStatus[col.id].map((t) => (
                      <DraggableCard key={t.id} id={t.id}>
                        <TaskCard
                          task={t}
                          isManager={isManager}
                          projects={projects}
                          onOpen={() => setActiveTask(t)}
                        />
                      </DraggableCard>
                    ))}
                  </DroppableColumn>
                </div>
              </div>
            </div>
          ))}
        </div>
      </DndContext>

      <TaskModal
        key={activeTask?.id ?? 'none'}
        user={user}
        isManager={isManager}
        task={activeTask}
        projects={projects}
        onClose={() => setActiveTask(null)}
        onDeleted={() => loadAll()}
        onSaved={() => loadAll()}
      />
    </motion.section>
  )
}

function DroppableColumn({ id, children }: { id: TaskStatus; children: React.ReactNode }) {
  const { setNodeRef, isOver } = useDroppable({ id })
  return (
    <div ref={setNodeRef} className={`kDrop ${isOver ? 'kDrop--over' : ''}`}>
      {children}
    </div>
  )
}

function DraggableCard({ id, children }: { id: string; children: React.ReactNode }) {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({ id })
  const style = transform ? { transform: `translate3d(${transform.x}px, ${transform.y}px, 0)` } : undefined

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`kDrag ${isDragging ? 'kDrag--dragging' : ''}`}
      {...listeners}
      {...attributes}
    >
      {children}
    </div>
  )
}
