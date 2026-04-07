import { apiRequest } from './client'

export type ProjectStat = {
  projectId: string
  name: string
  color: string
  total: number
  done: number
  todo: number
  inProgress: number
  completionPct: number
}

export type ProjectStackRow = {
  name: string
  fullName: string
  color: string
  todo: number
  inProgress: number
  done: number
}

export type WeeklyPoint = {
  date: string
  label: string
  count: number
}

export type OverviewStats = {
  projects: ProjectStat[]
  overall: {
    total: number
    done: number
    todo: number
    inProgress: number
    completionPct: number
  }
  priorityBreakdown: {
    low: number
    medium: number
    high: number
  }
  overdue: number
  recentDoneWeek: number
  weeklyCompletionTrend: WeeklyPoint[]
  projectStacks: ProjectStackRow[]
}

export async function fetchOverviewStats(): Promise<OverviewStats> {
  return apiRequest<OverviewStats>('/api/stats/overview')
}
