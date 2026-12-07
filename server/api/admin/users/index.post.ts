import type { ApiUserAdmin, ApiUserCreate } from '#shared/types/api'
import { requireRole } from '../../../utils/auth'
import { hashPassword } from '../../../utils/password'
import { parseWith, userCreateSchema } from '../../../utils/validation'
import { query } from '../../../utils/db'

export default defineEventHandler(async (event): Promise<ApiUserAdmin> => {
  await requireRole(event, ['admin'])
  const body = parseWith(userCreateSchema, await readBody(event)) as ApiUserCreate

  if (body.role === 'client' && !body.customer_id) {
    throw createError({ statusCode: 422, statusMessage: 'Unprocessable Entity', message: 'Для клиента нужна компания.' })
  }

  const { rows: existing } = await query('SELECT id FROM users WHERE lower(email) = lower($1)', [body.email])
  if (existing.length > 0) {
    throw createError({ statusCode: 409, statusMessage: 'Conflict', message: 'Пользователь с такой почтой уже существует.' })
  }

  const id = `u-${Date.now().toString(36)}`
  const { rows } = await query<ApiUserAdmin>(
    `INSERT INTO users (id, name, email, role, customer_id, password_hash)
     VALUES ($1,$2,$3,$4,$5,$6)
     RETURNING id, name, email, role, customer_id, is_active, avatar_color`,
    [id, body.name, body.email, body.role, body.role === 'client' ? body.customer_id ?? null : null, hashPassword(body.password)]
  )
  return rows[0]!
})
