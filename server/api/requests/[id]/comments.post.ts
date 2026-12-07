import type { ApiCommentResponse } from '#shared/types/api'
import { requireUser } from '../../../utils/auth'
import { createComment } from '../../../utils/comments'

/** Совместимый вложенный маршрут: POST /api/requests/:id/comments. */
export default defineEventHandler(async (event): Promise<ApiCommentResponse> => {
  const user = await requireUser(event)
  const requestId = String(getRouterParam(event, 'id'))
  return await createComment(user, requestId, await readBody(event))
})
