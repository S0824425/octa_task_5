import type { ApiCategory, ApiEntityListResponse } from '#shared/types/api'
import { requireUser } from '../../utils/auth'
import { query } from '../../utils/db'

export default defineEventHandler(async (event): Promise<ApiEntityListResponse<ApiCategory>> => {
  await requireUser(event)
  const { rows } = await query<ApiCategory>('SELECT id, name, color FROM categories ORDER BY name')
  return { items: rows }
})
