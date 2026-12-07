import type { ApiCommentResponse } from '#shared/types/api'
import { z } from 'zod'
import { requireUser } from '../../utils/auth'
import { createComment } from '../../utils/comments'
import { parseWith } from '../../utils/validation'

const bodySchema = z.object({
  request_id: z.string().trim().min(1).max(64),
  internal: z.boolean().optional()
})

export default defineEventHandler(async (event): Promise<ApiCommentResponse> => {
  const user = await requireUser(event)
  const payload = await readBody(event)
  const { request_id } = parseWith(bodySchema, payload)
  return await createComment(user, request_id, payload)
})
