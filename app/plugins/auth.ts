import type { SessionResponse, SessionUser } from '#shared/types/session'

/**
 * Один источник сессии: на SSR cookie пробрасывается через useRequestFetch,
 * на клиенте — обычный запрос к /api/auth/me.
 */
export default defineNuxtPlugin(async () => {
  const requestFetch = useRequestFetch()
  const session = useState<SessionUser | null>('auth:session', () => null)
  try {
    const response = await requestFetch<SessionResponse | null>('/api/auth/me')
    session.value = response?.user ?? null
  } catch {
    session.value = null
  }
})
