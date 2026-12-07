import type { H3Event } from 'h3'
import type { SessionUser } from '#shared/types/session'
import type { UserRole } from '#shared/domain/roles'
import type { Permission } from '#shared/domain/permissions'
import { can } from '#shared/domain/permissions'
import { normalizeRole } from '#shared/domain/roles'
import { query } from './db'
import { initialsFrom } from '#shared/utils/initials'

export const SESSION_COOKIE = 'wf_session'
const SESSION_TTL_MS = 1000 * 60 * 60 * 24 * 7

interface UserRow {
  id: string
  name: string
  email: string
  role: string
  customer_id: string | null
  avatar_color: string
  is_active: boolean
}

function toSessionUser(row: UserRow): SessionUser {
  const role: UserRole = normalizeRole(row.role)
  return {
    id: row.id,
    name: row.name,
    email: row.email,
    role,
    customerId: row.customer_id,
    initials: initialsFrom(row.name),
    avatarColor: row.avatar_color
  }
}

export async function getSessionUser(event: H3Event): Promise<SessionUser | null> {
  const token = getCookie(event, SESSION_COOKIE)
  if (!token) return null

  const { rows } = await query<UserRow & { expires_at: string }>(
    `SELECT u.id, u.name, u.email, u.role, u.customer_id, u.avatar_color, u.is_active, s.expires_at
       FROM sessions s
       JOIN users u ON u.id = s.user_id
      WHERE s.token = $1 AND s.expires_at > now()`,
    [token]
  )
  const row = rows[0]
  if (!row || !row.is_active) return null
  return toSessionUser(row)
}

/** Требует авторизации, иначе 401. */
export async function requireUser(event: H3Event): Promise<SessionUser> {
  const user = await getSessionUser(event)
  if (!user) {
    throw createError({
      statusCode: 401,
      statusMessage: 'Unauthorized',
      message: 'Требуется вход в систему.'
    })
  }
  return user
}

/** Требует одну из ролей, иначе 403. */
export async function requireRole(event: H3Event, roles: UserRole[]): Promise<SessionUser> {
  const user = await requireUser(event)
  if (!roles.includes(user.role)) {
    throw createError({
      statusCode: 403,
      statusMessage: 'Forbidden',
      message: 'Недостаточно прав для этой операции.'
    })
  }
  return user
}

/** Требует конкретное право из shared/permissions. */
export async function requirePermission(event: H3Event, permission: Permission): Promise<SessionUser> {
  const user = await requireUser(event)
  if (!can(user.role, permission)) {
    throw createError({
      statusCode: 403,
      statusMessage: 'Forbidden',
      message: 'Недостаточно прав для этой операции.'
    })
  }
  return user
}

export async function createSession(userId: string): Promise<{ token: string; expiresAt: Date }> {
  const token = randomSessionToken()
  const expiresAt = new Date(Date.now() + SESSION_TTL_MS)
  await query('INSERT INTO sessions (token, user_id, expires_at) VALUES ($1, $2, $3)', [token, userId, expiresAt])
  return { token, expiresAt }
}

export async function destroySession(token: string | undefined): Promise<void> {
  if (!token) return
  await query('DELETE FROM sessions WHERE token = $1', [token])
}

export function setSessionCookie(event: H3Event, token: string, expiresAt: Date): void {
  setCookie(event, SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    expires: expiresAt
  })
}

export function clearSessionCookie(event: H3Event): void {
  deleteCookie(event, SESSION_COOKIE, { path: '/' })
}

function randomSessionToken(): string {
  const bytes = new Uint8Array(32)
  crypto.getRandomValues(bytes)
  return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('')
}

/** Клиент видит только свои заявки, остальные — все. */
export function requestScopeFilter(user: SessionUser): { clause: string; values: unknown[] } {
  if (user.role === 'client') {
    return { clause: '(r.customer_id = $1)', values: [user.customerId] }
  }
  return { clause: 'TRUE', values: [] }
}

