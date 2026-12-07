import type { RequestPriority, RequestStatus } from './roles'

export const REQUEST_STATUSES: RequestStatus[] = [
  'new',
  'assigned',
  'in-progress',
  'waiting',
  'escalated',
  'resolved',
  'closed'
]

export const REQUEST_PRIORITIES: RequestPriority[] = ['critical', 'high', 'normal', 'low']

/**
 * Разрешённые переходы статусов. Источник истины — сервер,
 * UI использует тот же список, чтобы не показывать заведомо недопустимые действия.
 */
export const STATUS_TRANSITIONS: Record<RequestStatus, RequestStatus[]> = {
  new: ['assigned', 'in-progress', 'escalated', 'closed'],
  assigned: ['new', 'in-progress', 'waiting', 'escalated', 'closed'],
  'in-progress': ['waiting', 'escalated', 'resolved', 'closed'],
  waiting: ['in-progress', 'escalated', 'resolved', 'closed'],
  escalated: ['in-progress', 'waiting', 'resolved', 'closed'],
  resolved: ['in-progress', 'closed'],
  closed: ['new']
}

export function isRequestStatus(value: string | null | undefined): value is RequestStatus {
  return Boolean(value) && (REQUEST_STATUSES as string[]).includes(value as string)
}

export function isRequestPriority(value: string | null | undefined): value is RequestPriority {
  return Boolean(value) && (REQUEST_PRIORITIES as string[]).includes(value as string)
}

export function canTransition(from: RequestStatus, to: RequestStatus): boolean {
  if (from === to) return false
  return STATUS_TRANSITIONS[from].includes(to)
}
