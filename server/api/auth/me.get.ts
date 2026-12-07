import type { SessionResponse } from '#shared/types/session'
import { getSessionUser } from '../../utils/auth'

export default defineEventHandler(async (event): Promise<SessionResponse | null> => {
  const user = await getSessionUser(event)
  return user ? { user } : null
})
