import { clearSessionCookie, destroySession, SESSION_COOKIE } from '../../utils/auth'

export default defineEventHandler(async (event): Promise<{ ok: true }> => {
  const token = getCookie(event, SESSION_COOKIE)
  await destroySession(token)
  clearSessionCookie(event)
  return { ok: true }
})
