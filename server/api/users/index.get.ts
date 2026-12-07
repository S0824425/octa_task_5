import type { ApiEntityListResponse, ApiUser } from '#shared/types/api'
import { requireUser } from '../../utils/auth'
import { query } from '../../utils/db'

/**
 * Список исполнителей для фильтров/назначения.
 * Возвращает только активных сотрудников и не отдаёт password_hash.
 */
export default defineEventHandler(async (event): Promise<ApiEntityListResponse<ApiUser>> => {
  await requireUser(event)
  const { rows } = await query<ApiUser>(
    `SELECT id, name, role, email
       FROM users
      WHERE is_active = TRUE AND role IN ('operator', 'agent', 'admin')
      ORDER BY name`
  )
  return { items: rows }
})
