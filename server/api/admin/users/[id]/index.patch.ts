import type { ApiUserAdmin } from '#shared/types/api'
import { requireRole } from '../../../../utils/auth'
import { parseWith, userPatchSchema } from '../../../../utils/validation'
import { query } from '../../../../utils/db'

export default defineEventHandler(async (event): Promise<ApiUserAdmin> => {
  const admin = await requireRole(event, ['admin'])
  const id = String(getRouterParam(event, 'id'))
  const body = parseWith(userPatchSchema, await readBody(event))

  if (id === admin.id) {
    throw createError({ statusCode: 422, statusMessage: 'Unprocessable Entity', message: 'Нельзя изменить собственную роль или доступ.' })
  }

  const sets: string[] = []
  const values: unknown[] = []
  if (body.is_active !== undefined) {
    values.push(body.is_active)
    sets.push(`is_active = $${values.length}`)
  }
  if (body.role !== undefined) {
    values.push(body.role)
    sets.push(`role = $${values.length}`)
  }
  if (sets.length === 0) {
    throw createError({ statusCode: 422, statusMessage: 'Unprocessable Entity', message: 'Нет изменений.' })
  }

  values.push(id)
  const { rows } = await query<ApiUserAdmin>(
    `UPDATE users SET ${sets.join(', ')} WHERE id = $${values.length}
     RETURNING id, name, email, role, customer_id, is_active, avatar_color`,
    values
  )
  if (!rows[0]) throw createError({ statusCode: 404, statusMessage: 'Not Found', message: 'Пользователь не найден.' })
  return rows[0]
})
