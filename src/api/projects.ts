import { apiRequest, emitDataRefresh } from './client'
import type { Project } from '../store/projects'

export async function fetchProjects(): Promise<Project[]> {
  return apiRequest<Project[]>('/api/projects')
}

export async function createProjectApi(input: { name: string; color: string }): Promise<Project> {
  const p = await apiRequest<Project>('/api/projects', {
    method: 'POST',
    body: JSON.stringify(input),
  })
  emitDataRefresh()
  return p
}

export async function deleteProjectApi(id: string): Promise<void> {
  await apiRequest(`/api/projects/${id}`, { method: 'DELETE' })
  emitDataRefresh()
}
