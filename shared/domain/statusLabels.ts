import type { RequestStatus } from './roles'

/** Подписи статусов для истории/уведомлений. */
export const STATUS_META: Record<RequestStatus, { label: string }> = {
  new: { label: 'Новая' },
  assigned: { label: 'Назначена' },
  'in-progress': { label: 'В работе' },
  waiting: { label: 'Ожидание' },
  escalated: { label: 'Эскалирована' },
  resolved: { label: 'Решена' },
  closed: { label: 'Закрыта' }
}
