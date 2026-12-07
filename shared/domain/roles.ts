export type UserRole = 'client' | 'operator' | 'agent' | 'admin'

export type RequestStatus =
  | 'new'
  | 'assigned'
  | 'in-progress'
  | 'waiting'
  | 'escalated'
  | 'resolved'
  | 'closed'

export type RequestPriority = 'critical' | 'high' | 'normal' | 'low'

export type TimelineType = 'created' | 'assigned' | 'status' | 'comment' | 'resolved' | 'escalated'

export const USER_ROLES: UserRole[] = ['client', 'operator', 'agent', 'admin']

export const ROLE_LABELS: Record<UserRole, string> = {
  client: 'Клиент',
  operator: 'Оператор',
  agent: 'Агент',
  admin: 'Администратор'
}

function isUserRole(value: string): value is UserRole {
  return (USER_ROLES as string[]).includes(value)
}

/** Роль из БД приходит строкой — нормализуем до известного значения. */
export function normalizeRole(value: string | null | undefined): UserRole {
  return value && isUserRole(value) ? value : 'client'
}
