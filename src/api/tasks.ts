import { apiRequest, emitDataRefresh } from './client'
import type { TaskItem, TaskPriority, TaskStatus } from '../store/tasks'

export async function fetchTasks(): Promise<TaskItem[]> {
  return apiRequest<TaskItem[]>('/api/tasks')
}

export async function createTaskApi(input: {
  title: string
  description: string
  projectId: string
  priority: TaskPriority
  dueDate: string | null
}): Promise<TaskItem> {
  const t = await apiRequest<TaskItem>('/api/tasks', {
    method: 'POST',
    body: JSON.stringify(input),
  })
  emitDataRefresh()
  return t
}

export async function updateTaskApi(
  id: string,
  patch: Partial<{
    title: string
    description: string
    status: TaskStatus
    projectId: string
    priority: TaskPriority
    dueDate: string | null
  }>,
): Promise<TaskItem> {
  const t = await apiRequest<TaskItem>(`/api/tasks/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(patch),
  })
  emitDataRefresh()
  return t
}

export async function deleteTaskApi(id: string): Promise<void> {
  await apiRequest(`/api/tasks/${id}`, { method: 'DELETE' })
  emitDataRefresh()
}
