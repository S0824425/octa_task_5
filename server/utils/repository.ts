import type { SessionUser } from '#shared/types/session'
import type { ApiComment, ApiCustomer, ApiRequestDetail, ApiTimelineItem } from '#shared/types/api'
import { query } from './db'

export interface RequestRow {
  id: string
  number: string
  title: string
  description: string
  status: string
  priority: string
  customer_id: string | null
  category_id: string | null
  assignee_id: string | null
  created_by: string | null
  created_at: string
  updated_at: string
  due_at: string | null
  sla_progress: number
  version: number
  tags: string[] | null
  assignee_name: string | null
  assignee_role: string | null
  assignee_active: boolean | null
}

export interface ListFilters {
  search: string
  status: string
  priority: string
  assignee: string
  customer: string
  category: string
  sort: string
  page: number
  perPage: number
}


export async function listRequests(user: SessionUser, filters: ListFilters): Promise<{ items: RequestRow[]; total: number }> {
  const where: string[] = []
  const values: unknown[] = []

  if (user.role === 'client') {
    values.push(user.customerId)
    where.push(`r.customer_id = $${values.length}`)
  }

  if (filters.search) {
    values.push(`%${filters.search}%`)
    const idx = values.length
    where.push(`(r.title ILIKE $${idx} OR r.number ILIKE $${idx} OR c.company ILIKE $${idx} OR cat.name ILIKE $${idx})`)
  }
  if (filters.status && filters.status !== 'all') {
    values.push(filters.status)
    where.push(`r.status = $${values.length}`)
  }
  if (filters.priority && filters.priority !== 'all') {
    values.push(filters.priority)
    where.push(`r.priority = $${values.length}`)
  }
  if (filters.assignee && filters.assignee !== 'all') {
    if (filters.assignee === 'none') {
      where.push('r.assignee_id IS NULL')
    } else {
      values.push(filters.assignee)
      where.push(`r.assignee_id = $${values.length}`)
    }
  }
  if (filters.customer && filters.customer !== 'all') {
    values.push(filters.customer)
    where.push(`r.customer_id = $${values.length}`)
  }
  if (filters.category && filters.category !== 'all') {
    values.push(filters.category)
    where.push(`r.category_id = $${values.length}`)
  }

  const whereSql = where.length > 0 ? `WHERE ${where.join(' AND ')}` : ''
  const orderSql =
    filters.sort === 'number_asc'
      ? 'ORDER BY r.id ASC'
      : filters.sort === 'priority_desc'
        ? `ORDER BY CASE r.priority WHEN 'critical' THEN 0 WHEN 'high' THEN 1 WHEN 'normal' THEN 2 ELSE 3 END ASC`
        : 'ORDER BY r.updated_at DESC'

  const countResult = await query<{ count: string }>(
    `SELECT count(*)::text AS count
       FROM requests r
       LEFT JOIN customers c ON c.id = r.customer_id
       LEFT JOIN categories cat ON cat.id = r.category_id
       ${whereSql}`,
    values
  )
  const total = Number(countResult.rows[0]?.count ?? 0)

  const pagedValues = [...values, filters.perPage, (filters.page - 1) * filters.perPage]
  const { rows } = await query<RequestRow>(
    `SELECT r.*, u.name AS assignee_name, u.role AS assignee_role, u.is_active AS assignee_active,
            COALESCE(array_agg(t.tag) FILTER (WHERE t.tag IS NOT NULL), '{}') AS tags
       FROM requests r
       LEFT JOIN customers c ON c.id = r.customer_id
       LEFT JOIN categories cat ON cat.id = r.category_id
       LEFT JOIN users u ON u.id = r.assignee_id
       LEFT JOIN request_tags t ON t.request_id = r.id
       ${whereSql}
       GROUP BY r.id, u.name, u.role, u.is_active
       ${orderSql}
       LIMIT $${values.length + 1} OFFSET $${values.length + 2}`,
    pagedValues
  )
  return { items: rows, total }
}

export async function findRequest(id: string): Promise<RequestRow | undefined> {
  const { rows } = await query<RequestRow>(
    `SELECT r.*, u.name AS assignee_name, u.role AS assignee_role, u.is_active AS assignee_active,
            COALESCE(array_agg(t.tag) FILTER (WHERE t.tag IS NOT NULL), '{}') AS tags
       FROM requests r
       LEFT JOIN users u ON u.id = r.assignee_id
       LEFT JOIN request_tags t ON t.request_id = r.id
      WHERE r.id = $1
      GROUP BY r.id, u.name, u.role, u.is_active`,
    [id]
  )
  return rows[0]
}

export function canViewRequest(user: SessionUser, request: RequestRow): boolean {
  if (user.role !== 'client') return true
  return request.customer_id === user.customerId
}

export async function requestComments(requestId: string, includeInternal: boolean): Promise<ApiComment[]> {
  const { rows } = await query<{ id: string; body: string; internal: boolean; created_at: string; author: string }>(
    `SELECT c.id, c.body, c.internal, c.created_at, COALESCE(u.name, 'Оператор') AS author
       FROM comments c
       LEFT JOIN users u ON u.id = c.author_id
      WHERE c.request_id = $1 ${includeInternal ? '' : 'AND c.internal = FALSE'}
      ORDER BY c.created_at ASC`,
    [requestId]
  )
  return rows.map((row) => ({
    id: row.id,
    author: row.author,
    body: row.body,
    internal: row.internal,
    created_at: row.created_at
  }))
}

export async function requestTimeline(requestId: string): Promise<ApiTimelineItem[]> {
  const { rows } = await query<ApiTimelineItem>(
    `SELECT id, type, title, description, author, created_at
       FROM timeline
      WHERE request_id = $1
      ORDER BY created_at ASC`,
    [requestId]
  )
  return rows
}

export async function toApiDetail(row: RequestRow, includeInternal: boolean): Promise<ApiRequestDetail> {
  return {
    id: row.id,
    number: row.number,
    title: row.title,
    description: row.description,
    status: row.status,
    priority: row.priority,
    customer_id: row.customer_id,
    category_id: row.category_id,
    assignee_id: row.assignee_id,
    created_by: row.created_by,
    created_at: row.created_at,
    updated_at: row.updated_at,
    due_at: row.due_at,
    sla_progress: row.sla_progress,
    version: row.version,
    tags: row.tags ?? [],
    comments: await requestComments(row.id, includeInternal),
    timeline: await requestTimeline(row.id)
  }
}

export async function listCustomers(user: SessionUser): Promise<ApiCustomer[]> {
  if (user.role === 'client') {
    const { rows } = await query<ApiCustomer>(
      'SELECT id, name, company, email, phone FROM customers WHERE id = $1 ORDER BY name',
      [user.customerId]
    )
    return rows
  }
  const { rows } = await query<ApiCustomer>('SELECT id, name, company, email, phone FROM customers ORDER BY name')
  return rows
}

