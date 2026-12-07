import type { RequestPriority, RequestStatus, StatusMeta, PriorityMeta } from '~/types/request'
import { REQUEST_PRIORITIES, REQUEST_STATUSES } from '#shared/domain/requests'

export const STATUS_META: Record<RequestStatus, StatusMeta> = {
  new: { value: 'new', label: 'Новая', fg: 'var(--octagon-status-new-fg)', bg: 'var(--octagon-status-new-bg)' },
  assigned: { value: 'assigned', label: 'Назначена', fg: 'var(--octagon-status-assigned-fg)', bg: 'var(--octagon-status-assigned-bg)' },
  'in-progress': { value: 'in-progress', label: 'В работе', fg: 'var(--octagon-status-in-progress-fg)', bg: 'var(--octagon-status-in-progress-bg)' },
  waiting: { value: 'waiting', label: 'Ожидание', fg: 'var(--octagon-status-waiting-fg)', bg: 'var(--octagon-status-waiting-bg)' },
  escalated: { value: 'escalated', label: 'Эскалирована', fg: 'var(--octagon-status-escalated-fg)', bg: 'var(--octagon-status-escalated-bg)' },
  resolved: { value: 'resolved', label: 'Решена', fg: 'var(--octagon-status-resolved-fg)', bg: 'var(--octagon-status-resolved-bg)' },
  closed: { value: 'closed', label: 'Закрыта', fg: 'var(--octagon-status-closed-fg)', bg: 'var(--octagon-status-closed-bg)' }
}

export const PRIORITY_META: Record<RequestPriority, PriorityMeta> = {
  critical: { value: 'critical', label: 'Критический', color: 'var(--octagon-priority-critical)' },
  high: { value: 'high', label: 'Высокий', color: 'var(--octagon-priority-high)' },
  normal: { value: 'normal', label: 'Обычный', color: 'var(--octagon-priority-normal)' },
  low: { value: 'low', label: 'Низкий', color: 'var(--octagon-priority-low)' }
}

export const STATUS_ORDER: RequestStatus[] = [...REQUEST_STATUSES]
export const PRIORITY_ORDER: RequestPriority[] = [...REQUEST_PRIORITIES]

export const STATUS_OPTIONS = STATUS_ORDER.map((status) => STATUS_META[status])
export const PRIORITY_OPTIONS = PRIORITY_ORDER.map((priority) => PRIORITY_META[priority])
