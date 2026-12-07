import type { ApiRequestDetail } from '#shared/types/api'
import { can } from '#shared/domain/permissions'
import { requireUser } from '../../utils/auth'
import { findRequest, toApiDetail } from '../../utils/repository'
import { parseWith, requestCreateSchema } from '../../utils/validation'
import { query, withTransaction } from '../../utils/db'

export default defineEventHandler(async (event): Promise<ApiRequestDetail> => {
  const user = await requireUser(event)
  if (!can(user.role, 'requests.create')) {
    throw createError({ statusCode: 403, statusMessage: 'Forbidden', message: 'Недостаточно прав для создания заявки.' })
  }

  const body = parseWith(requestCreateSchema, await readBody(event))

  // Клиент может создать заявку только для своей компании.
  const customerId = user.role === 'client' ? user.customerId : body.customer_id ?? null
  if (!customerId) {
    throw createError({ statusCode: 422, statusMessage: 'Unprocessable Entity', message: 'Укажите клиента для заявки.' })
  }

  const { rows: customers } = await query('SELECT id FROM customers WHERE id = $1', [customerId])
  if (customers.length === 0) {
    throw createError({ statusCode: 422, statusMessage: 'Unprocessable Entity', message: 'Клиент не найден.' })
  }

  if (body.category_id) {
    const { rows } = await query('SELECT id FROM categories WHERE id = $1', [body.category_id])
    if (rows.length === 0) {
      throw createError({ statusCode: 422, statusMessage: 'Unprocessable Entity', message: 'Категория не найдена.' })
    }
  }

  const created = await withTransaction(async (client) => {
    const { rows } = await client.query<{ next: string }>(
      "SELECT COALESCE(MAX(NULLIF(regexp_replace(number, '\\D', '', 'g'), '')::int), 1000) + 1 AS next FROM requests"
    )
    const nextNumber = Number(rows[0]?.next ?? 1043)
    const id = String(nextNumber)
    const number = `#${id}`

    await client.query(
      `INSERT INTO requests (id, number, title, description, priority, customer_id, category_id, created_by, status,
                             due_at, sla_progress)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,'new', now() + interval '2 days', 0)`,
      [id, number, body.title, body.description ?? '', body.priority ?? 'normal', customerId, body.category_id ?? null, user.id]
    )
    await client.query(
      'INSERT INTO timeline (id, request_id, type, title, description, author_id, author) VALUES ($1,$2,$3,$4,$5,$6,$7)',
      [`tl-${id}-created`, id, 'created', 'Заявка создана', 'Через интерфейс WorkFlow', user.id, user.name]
    )
    return id
  })

  const row = await findRequest(created)
  return await toApiDetail(row!, true)
})
