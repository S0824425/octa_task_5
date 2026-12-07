import type { ApiCustomer, ApiEntityListResponse } from '#shared/types/api'
import { requireUser } from '../../utils/auth'
import { listCustomers } from '../../utils/repository'

export default defineEventHandler(async (event): Promise<ApiEntityListResponse<ApiCustomer>> => {
  const user = await requireUser(event)
  return { items: await listCustomers(user) }
})
