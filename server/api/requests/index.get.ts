import type { ApiListResponse, ApiRequestDetail } from '#shared/types/api'
import { requireUser } from '../../utils/auth'
import { toApiDetail, listRequests } from '../../utils/repository'
import { parseWith, type ListQuery } from '../../utils/validation'
import { z } from 'zod'
import { REQUEST_PRIORITIES, REQUEST_STATUSES } from '#shared/domain/requests'

const querySchema = z.object({
  q: z.string().trim().max(200).optional(),
  status: z.enum(['all', ...REQUEST_STATUSES]).optional(),
  priority: z.enum(['all', ...REQUEST_PRIORITIES]).optional(),
  assignee: z.string().trim().max(64).optional(),
  customer: z.string().trim().max(64).optional(),
  category: z.string().trim().max(64).optional(),
  sort: z.enum(['updated_desc', 'priority_desc', 'number_asc']).optional(),
  page: z.coerce.number().int().min(1).max(10_000).optional(),
  per_page: z.coerce.number().int().min(1).max(50).optional()
})

export default defineEventHandler(async (event): Promise<ApiListResponse<ApiRequestDetail>> => {
  const user = await requireUser(event)
  const query = parseWith(querySchema, getQuery(event)) as ListQuery

  const { items, total } = await listRequests(user, {
    search: query.q ?? '',
    status: query.status ?? 'all',
    priority: query.priority ?? 'all',
    assignee: query.assignee ?? 'all',
    customer: query.customer ?? 'all',
    category: query.category ?? 'all',
    sort: query.sort ?? 'updated_desc',
    page: query.page ?? 1,
    perPage: query.per_page ?? 10
  })

  const includeInternal = user.role !== 'client'
  const details = await Promise.all(items.map((row) => toApiDetail(row, includeInternal)))
  const perPage = query.per_page ?? 10
  const page = query.page ?? 1

  return {
    items: details,
    meta: { total, page, per_page: perPage, pages: Math.ceil(total / perPage) }
  }
})
