import type { UserRole } from '#shared/domain/roles'

export type RouteDecision =
  | { action: 'allow' }
  | { action: 'redirect'; to: string; replace: boolean }

export interface RouteGuardInput {
  path: string
  fullPath: string
  redirectQuery?: string
  role: UserRole | null
  hasPermission: (permission: 'users.manage') => boolean
}

const PUBLIC_ROUTES = new Set(['/', '/login'])
const PRIVATE_PREFIXES = ['/requests', '/dashboard', '/profile', '/admin']

/**
 * Чистое правило доступа к маршруту — покрывается unit-тестами,
 * middleware лишь применяет решение.
 */
export function resolveRouteAccess(input: RouteGuardInput): RouteDecision {
  const { path, fullPath, redirectQuery, role, hasPermission } = input

  if (PUBLIC_ROUTES.has(path)) {
    if (path === '/login' && role) {
      const target = redirectQuery && redirectQuery.startsWith('/') ? redirectQuery : '/dashboard'
      return { action: 'redirect', to: target, replace: true }
    }
    return { action: 'allow' }
  }

  if (!PRIVATE_PREFIXES.some((prefix) => path.startsWith(prefix))) {
    return { action: 'allow' }
  }

  if (!role) {
    return { action: 'redirect', to: `/login?redirect=${encodeURIComponent(fullPath)}`, replace: true }
  }

  if (path.startsWith('/admin') && !hasPermission('users.manage')) {
    return { action: 'redirect', to: '/dashboard', replace: true }
  }

  return { action: 'allow' }
}
