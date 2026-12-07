import type { SessionResponse } from '#shared/types/session'
import type { UserRole } from '#shared/domain/roles'
import { normalizeRole } from '#shared/domain/roles'
import { initialsFrom } from '#shared/utils/initials'
import { query } from '../../utils/db'
import { verifyPassword } from '../../utils/password'
import { createSession, setSessionCookie } from '../../utils/auth'
import { loginSchema, parseWith } from '../../utils/validation'

export default defineEventHandler(async (event): Promise<SessionResponse> => {
  const body = parseWith(loginSchema, await readBody(event))

  const { rows } = await query<{
    id: string
    name: string
    email: string
    role: string
    customer_id: string | null
    avatar_color: string
    password_hash: string
    is_active: boolean
  }>('SELECT id, name, email, role, customer_id, avatar_color, password_hash, is_active FROM users WHERE lower(email) = lower($1)', [
    body.email
  ])

  const user = rows[0]
  if (!user || !verifyPassword(body.password, user.password_hash)) {
    throw createError({
      statusCode: 401,
      statusMessage: 'Unauthorized',
      message: 'Неверная почта или пароль.'
    })
  }

  if (!user.is_active) {
    throw createError({
      statusCode: 403,
      statusMessage: 'Forbidden',
      message: 'Учётная запись деактивирована. Обратитесь к администратору.'
    })
  }

  const session = await createSession(user.id)
  setSessionCookie(event, session.token, session.expiresAt)

  const role: UserRole = normalizeRole(user.role)
  return {
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      role,
      customerId: user.customer_id,
      initials: initialsFrom(user.name),
      avatarColor: user.avatar_color
    }
  }
})
