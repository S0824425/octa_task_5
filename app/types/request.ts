import type { RequestPriority, RequestStatus, TimelineType, UserRole } from '#shared/domain/roles'

export type { RequestPriority, RequestStatus, TimelineType, UserRole }

export interface User {
  id: string
  name: string
  role: UserRole
  email: string
  initials: string
  avatarColor: string
}

export interface Requester {
  name: string
  company: string
  email: string
  phone: string
}

export interface TimelineEntry {
  id: string
  type: TimelineType
  title: string
  description?: string
  author: string
  createdAt: string
}

export interface Comment {
  id: string
  author: string
  initials: string
  createdAt: string
  body: string
  internal?: boolean
}

export interface CustomerView {
  id: string
  name: string
  company: string
  email?: string
  phone?: string
}

export interface UserView {
  id: string
  name: string
  role: string
  email?: string
}

export interface CategoryView {
  id: string
  name: string
}

/** Элемент списка заявок после нормализации API-ответа. */
export interface RequestSummary {
  id: string
  number: string
  title: string
  status: RequestStatus
  priority: RequestPriority
  createdAt: string
  updatedAt: string
  customer?: CustomerView
  assignee?: UserView
  category?: CategoryView
  dueAt?: string
  slaProgress?: number
  tags: string[]
}

/** Заявка с описанием, историей и комментариями. */
export interface RequestDetail extends RequestSummary {
  description: string
  version?: number
  timeline: TimelineEntry[]
  comments: Comment[]
}

export interface RequestListMeta {
  total: number
  page: number
  perPage: number
  pages: number
}

export interface StatusMeta {
  value: RequestStatus
  label: string
  fg: string
  bg: string
}

export interface PriorityMeta {
  value: RequestPriority
  label: string
  color: string
}

export interface SortOption {
  value: string
  label: string
}

export interface DashboardStat {
  id: string
  label: string
  value: number
  hint: string
  accent: string
  statuses: RequestStatus[]
}

export interface ToastAction {
  label: string
  run: () => void | Promise<void>
}

export interface ToastPayload {
  message: string
  tone?: 'success' | 'info' | 'error'
  action?: ToastAction
}
