import type { ApiEntityListResponse, ApiUserAdmin } from '#shared/types/api'
import { requireRole } from '../../../utils/auth'
import { query } from '../../../utils/db'

/** Полный список пользователей — только администратор. */
export default defineEventHandler(async (event): Promise<ApiEntityListResponse<ApiUserAdmin>> => {
  await requireRole(event, ['admin'])
  const { rows } = await query<ApiUserAdmin>(
    `SELECT id, name, email, role, customer_id, is_active, avatar_color
       FROM users
      ORDER BY name`
  )
  return { items: rows }
})
