import { getSessionUser } from '../utils/auth'

declare module 'h3' {
  interface H3EventContext {
    user: import('#shared/types/session').SessionUser | null
  }
}

/**
 * Session context на весь запрос: один поиск сессии, доступен в API через event.context.user.
 */
export default defineEventHandler(async (event) => {
  if (!event.path.startsWith('/api/')) return
  event.context.user = await getSessionUser(event)
})
