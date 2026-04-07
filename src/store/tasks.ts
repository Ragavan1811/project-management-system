import type { UserRole } from './auth'

export type TaskStatus = 'todo' | 'in_progress' | 'done'
export type TaskPriority = 'low' | 'medium' | 'high'

export type TaskItem = {
  id: string
  title: string
  description: string
  projectId: string
  priority: TaskPriority
  dueDate: string | null
  status: TaskStatus
  createdByRole: UserRole
  createdByEmail: string
  createdAt: number
  updatedAt: number
}
