import type { UserRole } from './roles'

/**
 * Что пользователь может делать в системе.
 * Проверяется на сервере; интерфейс использует только для UX.
 */
export type Permission =
  | 'requests.viewOwn'
  | 'requests.viewAll'
  | 'requests.create'
  | 'requests.editOwn'
  | 'requests.editAll'
  | 'requests.assign'
  | 'requests.transition'
  | 'comments.create'
  | 'comments.internal'
  | 'users.manage'
  | 'customers.manage'
  | 'categories.manage'

const PERMISSIONS: Record<UserRole, Permission[]> = {
  client: ['requests.viewOwn', 'requests.create', 'requests.editOwn', 'comments.create'],
  operator: [
    'requests.viewAll',
    'requests.create',
    'requests.editAll',
    'requests.assign',
    'requests.transition',
    'comments.create',
    'comments.internal',
    'customers.manage'
  ],
  agent: [
    'requests.viewAll',
    'requests.create',
    'requests.editOwn',
    'requests.transition',
    'comments.create',
    'comments.internal'
  ],
  admin: [
    'requests.viewAll',
    'requests.create',
    'requests.editAll',
    'requests.assign',
    'requests.transition',
    'comments.create',
    'comments.internal',
    'users.manage',
    'customers.manage',
    'categories.manage'
  ]
}

export function can(role: UserRole, permission: Permission): boolean {
  return PERMISSIONS[role].includes(permission)
}
