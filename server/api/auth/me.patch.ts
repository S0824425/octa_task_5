import { z } from 'zod'
import type { SessionResponse } from '#shared/types/session'
import { initialsFrom } from '#shared/utils/initials'
import { requireUser } from '../../utils/auth'
import { parseWith } from '../../utils/validation'
import { query } from '../../utils/db'

const profileSchema = z.object({
  name: z.string().trim().min(2).max(120)
})

export default defineEventHandler(async (event): Promise<SessionResponse> => {
  const user = await requireUser(event)
  const body = parseWith(profileSchema, await readBody(event))

  const { rows } = await query<{ id: string; name: string; email: string; role: string; customer_id: string | null; avatar_color: string }>(
    `UPDATE users SET name = $1 WHERE id = $2
     RETURNING id, name, email, role, customer_id, avatar_color`,
    [body.name, user.id]
  )
  const updated = rows[0]!

  return {
    user: {
      id: updated.id,
      name: updated.name,
      email: updated.email,
      role: user.role,
      customerId: updated.customer_id,
      initials: initialsFrom(updated.name),
      avatarColor: updated.avatar_color
    }
  }
})
