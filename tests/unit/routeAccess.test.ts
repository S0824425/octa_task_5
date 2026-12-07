import { describe, expect, it } from 'vitest'
import { resolveRouteAccess } from '../../shared/domain/routeAccess'

const permission = (allowed: boolean) => () => allowed

describe('BUG-3: доступ к приватному маршруту после logout', () => {
  it('без сессии уводит на логин с redirect', () => {
    const decision = resolveRouteAccess({
      path: '/dashboard',
      fullPath: '/dashboard?tab=1',
      role: null,
      hasPermission: permission(false)
    })
    expect(decision).toEqual({
      action: 'redirect',
      to: '/login?redirect=%2Fdashboard%3Ftab%3D1',
      replace: true
    })
  })

  it('не пускает административный раздел без прав', () => {
    const decision = resolveRouteAccess({
      path: '/admin/users',
      fullPath: '/admin/users',
      role: 'agent',
      hasPermission: permission(false)
    })
    expect(decision).toEqual({ action: 'redirect', to: '/dashboard', replace: true })
  })

  it('пускает админа в /admin/users', () => {
    const decision = resolveRouteAccess({
      path: '/admin/users',
      fullPath: '/admin/users',
      role: 'admin',
      hasPermission: permission(true)
    })
    expect(decision.action).toBe('allow')
  })

  it('залогиненного не держит на /login', () => {
    const decision = resolveRouteAccess({
      path: '/login',
      fullPath: '/login',
      redirectQuery: '/requests/1042',
      role: 'operator',
      hasPermission: permission(false)
    })
    expect(decision).toEqual({ action: 'redirect', to: '/requests/1042', replace: true })
  })

  it('публичные страницы доступны всем', () => {
    for (const path of ['/', '/login']) {
      expect(
        resolveRouteAccess({ path, fullPath: path, role: null, hasPermission: permission(false) }).action
      ).toBe('allow')
    }
  })
})
