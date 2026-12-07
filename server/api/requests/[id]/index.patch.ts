import type { ApiRequestDetail } from '#shared/types/api'
import { canTransition, isRequestStatus } from '#shared/domain/requests'
import { STATUS_META } from '#shared/domain/statusLabels'
import { can } from '#shared/domain/permissions'
import { requireUser } from '../../../utils/auth'
import { findRequest, toApiDetail } from '../../../utils/repository'
import { requestPatchSchema, parseWith } from '../../../utils/validation'
import { withTransaction } from '../../../utils/db'
import { failIfConfigured } from '../../../utils/faults'

export default defineEventHandler(async (event): Promise<ApiRequestDetail> => {
  const user = await requireUser(event)
  // Тестовый переключатель сбоев (?fault=500|401) для E2E-regression.
  failIfConfigured(event, { statusCode: 500, message: 'Временный сбой сервера (regression-тест).' })
  failIfConfigured(event, { statusCode: 401, message: 'Сессия истекла (regression-тест).' })

  const id = String(getRouterParam(event, 'id'))
  const body = parseWith(requestPatchSchema, await readBody(event))

  await withTransaction(async (client) => {
    // Блокируем строку отдельным запросом: FOR UPDATE нельзя совмещать с GROUP BY.
    const locked = await client.query('SELECT id FROM requests WHERE id = $1 FOR UPDATE', [id])
    if (locked.rowCount === 0) {
      throw createError({ statusCode: 404, statusMessage: 'Not Found', message: 'Заявка не найдена.' })
    }

    const { rows } = await client.query(
      `SELECT r.*, u.name AS assignee_name, u.is_active AS assignee_active, u.role AS assignee_role,
              COALESCE(array_agg(t.tag) FILTER (WHERE t.tag IS NOT NULL), '{}') AS tags
         FROM requests r
         LEFT JOIN users u ON u.id = r.assignee_id
         LEFT JOIN request_tags t ON t.request_id = r.id
        WHERE r.id = $1
        GROUP BY r.id, u.name, u.is_active, u.role`,
      [id]
    )

    const row = rows[0]
    if (!row) throw createError({ statusCode: 404, statusMessage: 'Not Found', message: 'Заявка не найдена.' })
    if (user.role === 'client' && row.customer_id !== user.customerId) {
      throw createError({ statusCode: 404, statusMessage: 'Not Found', message: 'Заявка не найдена.' })
    }

    if (body.version !== undefined && body.version < row.version) {
      throw createError({
        statusCode: 409,
        statusMessage: 'Conflict',
        message: 'Заявку уже изменил другой пользователь. Обновите данные.'
      })
    }

    const isOwn = row.assignee_id === user.id
    const canEditAll = can(user.role, 'requests.editAll')
    if (!canEditAll && !(isOwn && can(user.role, 'requests.editOwn'))) {
      throw createError({ statusCode: 403, statusMessage: 'Forbidden', message: 'Недостаточно прав для изменения заявки.' })
    }

    const sets: string[] = []
    const values: unknown[] = []
    const log: Array<{ type: string; title: string }> = []

    if (body.status !== undefined) {
      if (!can(user.role, 'requests.transition')) {
        throw createError({ statusCode: 403, statusMessage: 'Forbidden', message: 'Недостаточно прав для смены статуса.' })
      }
      if (!isRequestStatus(row.status) || !canTransition(row.status, body.status)) {
        throw createError({
          statusCode: 409,
          statusMessage: 'Conflict',
          message: `Переход статуса «${row.status}» → «${body.status}» недопустим.`
        })
      }
      values.push(body.status)
      sets.push(`status = $${values.length}`)
      log.push({ type: 'status', title: `Статус изменён на «${STATUS_META[body.status].label}»` })
    }

    if (body.priority !== undefined) {
      if (!canEditAll && !isOwn) {
        throw createError({ statusCode: 403, statusMessage: 'Forbidden', message: 'Недостаточно прав для смены приоритета.' })
      }
      values.push(body.priority)
      sets.push(`priority = $${values.length}`)
    }

    if (body.assignee_id !== undefined) {
      if (!can(user.role, 'requests.assign')) {
        throw createError({ statusCode: 403, statusMessage: 'Forbidden', message: 'Недостаточно прав для назначения исполнителя.' })
      }
      if (body.assignee_id !== null) {
        const { rows: assignees } = await client.query<{ id: string; is_active: boolean }>(
          'SELECT id, is_active FROM users WHERE id = $1',
          [body.assignee_id]
        )
        const assignee = assignees[0]
        if (!assignee) {
          throw createError({ statusCode: 422, statusMessage: 'Unprocessable Entity', message: 'Пользователь не найден.' })
        }
        if (!assignee.is_active) {
          throw createError({
            statusCode: 422,
            statusMessage: 'Unprocessable Entity',
            message: 'Нельзя назначить деактивированного пользователя исполнителем.'
          })
        }
      }
      values.push(body.assignee_id)
      sets.push(`assignee_id = $${values.length}`)
    }

    values.push(id)
    await client.query(
      `UPDATE requests SET ${sets.join(', ')}, updated_at = now(), version = version + 1 WHERE id = $${values.length}`,
      values
    )

    for (const entry of log) {
      await client.query(
        'INSERT INTO timeline (id, request_id, type, title, description, author_id, author) VALUES ($1,$2,$3,$4,$5,$6,$7)',
        [`tl-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`, id, entry.type, entry.title, null, user.id, user.name]
      )
    }


  })

  // Читаем после коммита: другое соединение пула до коммита не видит изменений.
  const fresh = await findRequest(id)
  return await toApiDetail(fresh!, user.role !== 'client')
})






