import { resolveRouteAccess } from '#shared/domain/routeAccess'

/** Закрывает приватные страницы на уровне маршрутов (сервер всё равно проверяет доступ). */
export default defineNuxtRouteMiddleware((to) => {
  const session = useState<import('#shared/types/session').SessionUser | null>('auth:session', () => null)
  const auth = useAuth()

  const decision = resolveRouteAccess({
    path: to.path,
    fullPath: to.fullPath,
    redirectQuery: typeof to.query.redirect === 'string' ? to.query.redirect : undefined,
    role: session.value?.role ?? null,
    hasPermission: (permission) => auth.allow(permission)
  })

  if (decision.action === 'redirect') {
    return navigateTo(decision.to, { replace: decision.replace })
  }
})

