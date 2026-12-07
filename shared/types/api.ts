import type { RequestPriority, RequestStatus } from '#shared/domain/roles'

export interface ApiUser {
  id: string
  name: string
  role: string
  email?: string
}

export interface ApiCustomer {
  id: string
  name: string
  company?: string
  email?: string
  phone?: string
}

export interface ApiCategory {
  id: string
  name: string
  color?: string
}

export interface ApiTimelineItem {
  id: string
  type: 'created' | 'assigned' | 'status' | 'comment' | 'resolved' | 'escalated'
  title: string
  description?: string | null
  author: string
  created_at: string
}

export interface ApiComment {
  id: string
  author: string
  body: string
  created_at: string
  internal?: boolean
}

/**
 * Элемент списка. Обязательны только id/number/title/status/priority/created_at/updated_at:
 * остальные поля могут отсутствовать в отдельной записи.
 */
export interface ApiRequestListItem {
  id: string
  number: string
  title: string
  status: string
  priority: string
  created_at: string
  updated_at: string
  description?: string | null
  customer_id?: string | null
  category_id?: string | null
  assignee_id?: string | null
  created_by?: string | null
  due_at?: string | null
  sla_progress?: number | null
  tags?: string[] | null
}

export interface ApiRequestDetail extends ApiRequestListItem {
  timeline?: ApiTimelineItem[] | null
  comments?: ApiComment[] | null
  version?: number
}

export interface ApiPageMeta {
  total: number
  page: number
  per_page: number
  pages: number
}

export interface ApiListResponse<T> {
  items: T[]
  meta: ApiPageMeta
}

export interface ApiEntityListResponse<T> {
  items: T[]
}

export interface ApiErrorBody {
  statusCode: number
  statusMessage: string
  message: string
}

export interface ApiRequestPatch {
  status?: RequestStatus
  priority?: RequestPriority
  assignee_id?: string | null
  version?: number
}

export interface ApiRequestCreate {
  title: string
  description?: string
  priority?: RequestPriority
  category_id?: string | null
  customer_id?: string | null
}

export interface ApiCommentCreate {
  body: string
  internal?: boolean
}

export interface ApiCommentResponse {
  comment: ApiComment
}

export interface ApiUserAdmin {
  id: string
  name: string
  email: string
  role: string
  customer_id: string | null
  is_active: boolean
  avatar_color: string
}

export interface ApiUserCreate {
  name: string
  email: string
  password: string
  role: 'client' | 'operator' | 'agent' | 'admin'
  customer_id?: string | null
}

export type RequestSort = 'updated_desc' | 'priority_desc' | 'number_asc'

export interface RequestQuery {
  q?: string
  status?: string
  priority?: string
  assignee?: string
  customer?: string
  category?: string
  sort?: RequestSort
  page?: number
  per_page?: number
}
