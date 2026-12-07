import type { ApiRequestDetail } from '#shared/types/api'
import { requireUser } from '../../../utils/auth'
import { canViewRequest, findRequest, toApiDetail } from '../../../utils/repository'

export default defineEventHandler(async (event): Promise<ApiRequestDetail> => {
  const user = await requireUser(event)
  const id = String(getRouterParam(event, 'id'))

  const row = await findRequest(id)
  // Клиент не должен отличать «чужая» от «не существует» — 404 в обоих случаях.
  if (!row || !canViewRequest(user, row)) {
    throw createError({ statusCode: 404, statusMessage: 'Not Found', message: 'Заявка не найдена.' })
  }

  return await toApiDetail(row, user.role !== 'client')
})
