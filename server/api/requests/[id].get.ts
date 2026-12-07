import type { ApiRequestDetail } from '~/types/api'
import { buildRequestDetail, seedRequests } from '../../utils/seed'
import { applyScenario, getScenario } from '../../utils/api'

export default defineEventHandler(async (event): Promise<ApiRequestDetail> => {
  const query = getQuery(event)
  await applyScenario(getScenario(query))

  const id = getRouterParam(event, 'id')
  const request = seedRequests.find((item) => item.id === String(id))
  if (!request) {
    throw createError({
      statusCode: 404,
      statusMessage: 'Not Found',
      message: 'Заявка не найдена'
    })
  }
  return buildRequestDetail(request)
})
