import type { ApiComment, ApiCustomer, ApiRequestDetail, ApiRequestListItem, ApiTimelineItem } from '~/types/api'
import type {
  CategoryView,
  Comment,
  CustomerView,
  RequestDetail,
  RequestPriority,
  RequestStatus,
  RequestSummary,
  TimelineEntry,
  TimelineType,
  UserView
} from '~/types/request'
import { isRequestPriority, isRequestStatus } from '#shared/domain/requests'
import { initialsFrom } from '#shared/utils/initials'

export { initialsFrom }

export function normalizeStatus(value: string | null | undefined): RequestStatus {
  return isRequestStatus(value) ? value : 'new'
}

export function normalizePriority(value: string | null | undefined): RequestPriority {
  return isRequestPriority(value) ? value : 'normal'
}

export function toCustomerView(customer: ApiCustomer | undefined): CustomerView | undefined {
  if (!customer) return undefined
  return {
    id: customer.id,
    name: customer.name,
    company: customer.company ?? customer.name,
    email: customer.email,
    phone: customer.phone
  }
}

export function toUserView(user: { id: string; name: string; role: string; email?: string } | undefined): UserView | undefined {
  if (!user) return undefined
  return { id: user.id, name: user.name, role: user.role, email: user.email }
}

function toTimelineEntry(item: ApiTimelineItem): TimelineEntry {
  return {
    id: item.id,
    type: item.type satisfies TimelineType,
    title: item.title,
    description: item.description ?? undefined,
    author: item.author,
    createdAt: item.created_at
  }
}

function toComment(item: ApiComment): Comment {
  return {
    id: item.id,
    author: item.author,
    initials: initialsFrom(item.author),
    createdAt: item.created_at,
    body: item.body,
    internal: item.internal
  }
}

/** Единственная точка преобразования API → UI для списка и карточки заявки. */
export function mapRequestSummary(
  item: ApiRequestListItem,
  customers: ApiCustomer[] = [],
  users: { id: string; name: string; role: string; email?: string }[] = [],
  categories: { id: string; name: string }[] = []
): RequestSummary {
  return {
    id: item.id,
    number: item.number,
    title: item.title,
    status: normalizeStatus(item.status),
    priority: normalizePriority(item.priority),
    createdAt: item.created_at,
    updatedAt: item.updated_at,
    customer: toCustomerView(customers.find((customer) => customer.id === item.customer_id)),
    assignee: toUserView(users.find((user) => user.id === item.assignee_id)),
    category: item.category_id
      ? (() => {
          const found = categories.find((category) => category.id === item.category_id)
          return found ? ({ id: found.id, name: found.name } satisfies CategoryView) : undefined
        })()
      : undefined,
    dueAt: item.due_at ?? undefined,
    slaProgress: item.sla_progress ?? undefined,
    tags: Array.isArray(item.tags) ? [...item.tags] : []
  }
}

export function mapRequestDetail(
  item: ApiRequestDetail,
  customers: ApiCustomer[] = [],
  users: { id: string; name: string; role: string; email?: string }[] = [],
  categories: { id: string; name: string }[] = []
): RequestDetail {
  return {
    ...mapRequestSummary(item, customers, users, categories),
    description: item.description ?? '',
    version: item.version ?? 0,
    timeline: Array.isArray(item.timeline) ? item.timeline.map(toTimelineEntry) : [],
    comments: Array.isArray(item.comments) ? item.comments.map(toComment) : []
  }
}
