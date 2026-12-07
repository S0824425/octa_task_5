import type { ApiCommentResponse } from '#shared/types/api'
import { can } from '#shared/domain/permissions'
import type { SessionUser } from '#shared/types/session'
import { findRequest, requestComments } from '../utils/repository'
import { commentCreateSchema, parseWith } from '../utils/validation'
import { query } from '../utils/db'

/**
 * Общая логика создания комментария.
 * Используется и /api/requests/:id/comments, и /api/comments.
 */
export async function createComment(
  user: SessionUser,
  requestId: string,
  payload: unknown
): Promise<ApiCommentResponse> {
  const body = parseWith(commentCreateSchema, payload)

  const request = await findRequest(requestId)
  if (!request) throw createError({ statusCode: 404, statusMessage: 'Not Found', message: 'Заявка не найдена.' })
  if (user.role === 'client' && request.customer_id !== user.customerId) {
    throw createError({ statusCode: 404, statusMessage: 'Not Found', message: 'Заявка не найдена.' })
  }
  if (!can(user.role, 'comments.create')) {
    throw createError({ statusCode: 403, statusMessage: 'Forbidden', message: 'Недостаточно прав для комментариев.' })
  }

  const internal = Boolean(body.internal) && can(user.role, 'comments.internal')
  const commentId = `c-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`
  await query(
    'INSERT INTO comments (id, request_id, author_id, body, internal) VALUES ($1,$2,$3,$4,$5)',
    [commentId, requestId, user.id, body.body, internal]
  )

  const comments = await requestComments(requestId, true)
  return { comment: comments.find((comment) => comment.id === commentId)! }
}
