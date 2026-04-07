import type { CurrentUser, UserRole } from '../store/auth'

const AUTH_KEY = 'pms.auth.v2'

export type AuthState = {
  token: string
  user: CurrentUser
}

export function getAuth(): AuthState | null {
  try {
    const raw = localStorage.getItem(AUTH_KEY)
    if (!raw) return null
    const parsed: unknown = JSON.parse(raw)
    if (!parsed || typeof parsed !== 'object') return null
    const token = (parsed as { token?: unknown }).token
    const user = (parsed as { user?: unknown }).user
    if (typeof token !== 'string' || !user || typeof user !== 'object') return null
    const u = user as Record<string, unknown>
    if (
      typeof u.id !== 'string' ||
      typeof u.name !== 'string' ||
      typeof u.email !== 'string' ||
      (u.role !== 'employee' && u.role !== 'manager')
    )
      return null
    return {
      token,
      user: { id: u.id, name: u.name, email: u.email, role: u.role },
    }
  } catch {
    return null
  }
}

export function setAuth(state: AuthState) {
  localStorage.setItem(AUTH_KEY, JSON.stringify(state))
  window.dispatchEvent(new Event('pms-auth-changed'))
}

export function clearAuth() {
  localStorage.removeItem(AUTH_KEY)
  window.dispatchEvent(new Event('pms-auth-changed'))
}

export function getCurrentUser(): CurrentUser | null {
  return getAuth()?.user ?? null
}

export function logout() {
  clearAuth()
}

function baseUrl() {
  const env = import.meta.env.VITE_API_URL as string | undefined
  return env?.replace(/\/$/, '') || ''
}

export async function apiRequest<T>(
  path: string,
  init: RequestInit & { token?: string | null } = {},
): Promise<T> {
  const token = init.token !== undefined ? init.token : getAuth()?.token
  const headers = new Headers(init.headers)
  headers.set('Accept', 'application/json')
  if (init.body && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json')
  }
  if (token) {
    headers.set('Authorization', `Bearer ${token}`)
  }
  const url = `${baseUrl()}${path.startsWith('/') ? path : `/${path}`}`
  const res = await fetch(url, { ...init, headers })
  if (res.status === 401) {
    if (token) clearAuth()
    throw new Error('Unauthorized')
  }
  const text = await res.text()
  const data = text ? JSON.parse(text) : null
  if (!res.ok) {
    const msg = data?.error || res.statusText || 'Request failed'
    throw new Error(msg)
  }
  return data as T
}

export async function loginApi(input: { email: string; password: string }): Promise<AuthState> {
  const data = await apiRequest<{ token: string; user: CurrentUser }>('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify(input),
    token: null,
  })
  const state = { token: data.token, user: data.user }
  setAuth(state)
  return state
}

export async function registerApi(input: {
  name: string
  email: string
  password: string
  role: UserRole
}): Promise<AuthState> {
  const data = await apiRequest<{ token: string; user: CurrentUser }>('/api/auth/register', {
    method: 'POST',
    body: JSON.stringify(input),
    token: null,
  })
  const state = { token: data.token, user: data.user }
  setAuth(state)
  return state
}

export async function fetchMe(): Promise<CurrentUser> {
  return apiRequest<CurrentUser>('/api/auth/me')
}

export function emitDataRefresh() {
  window.dispatchEvent(new Event('pms-data-refresh'))
}
