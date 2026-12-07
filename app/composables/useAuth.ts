import type { SessionUser } from '#shared/types/session'
import { ROLE_LABELS } from '#shared/domain/roles'
import { can, type Permission } from '#shared/domain/permissions'
import { useRequestEntityStore } from '~/stores/requests'

export const AUTH_STATE_KEY = 'auth:session'

export function useAuth() {
  const session = useState<SessionUser | null>(AUTH_STATE_KEY, () => null)

  const user = computed<SessionUser>(() => session.value ?? {
    id: '',
    name: '',
    email: '',
    role: 'client',
    customerId: null,
    initials: '',
    avatarColor: '#79cee8'
  })

  const isAuthenticated = computed(() => Boolean(session.value))
  const role = computed(() => session.value?.role ?? 'client')
  const roleLabel = computed(() => ROLE_LABELS[role.value])

  async function refreshSession(): Promise<SessionUser | null> {
    try {
      const requestFetch = useRequestFetch()
      const response = await requestFetch<{ user: SessionUser } | null>('/api/auth/me')
      session.value = response?.user ?? null
    } catch {
      session.value = null
    }
    return session.value
  }

  async function login(email: string, password: string): Promise<{ ok: boolean; statusCode?: number; message?: string }> {
    try {
      const response = await $fetch<{ user: SessionUser }>('/api/auth/login', {
        method: 'POST',
        body: { email, password }
      })
      session.value = response.user
      return { ok: true }
    } catch (error) {
      const value = error as { statusCode?: number; data?: { message?: string }; message?: string }
      return { ok: false, statusCode: value.statusCode ?? 0, message: value.data?.message ?? value.message }
    }
  }

  async function logout(): Promise<void> {
    try {
      await $fetch('/api/auth/logout', { method: 'POST' })
    } finally {
      // Сессия и приватные кэши не должны переживать logout.
      session.value = null
      const entity = useRequestEntityStore()
      entity.$reset()
      await navigateTo('/login', { replace: true })
    }
  }

  function allow(permission: Permission): boolean {
    return can(role.value, permission)
  }

  return { user, session, isAuthenticated, role, roleLabel, login, logout, allow, refreshSession }
}


