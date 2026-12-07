import { describe, expect, it } from 'vitest'
import { canTransition, isRequestStatus } from '../../shared/domain/requests'
import { can } from '../../shared/domain/permissions'
import { normalizeRole } from '../../shared/domain/roles'

describe('статусные переходы заявки', () => {
  it('разрешает legal-переход new -> assigned', () => {
    expect(canTransition('new', 'assigned')).toBe(true)
  })

  it('запрещает new -> waiting (найдено на уровне 4)', () => {
    expect(canTransition('new', 'waiting')).toBe(false)
  })

  it('не считает переход в тот же статус изменением', () => {
    expect(canTransition('resolved', 'resolved')).toBe(false)
  })

  it('позволяет вернуть closed в new', () => {
    expect(canTransition('closed', 'new')).toBe(true)
  })

  it('валидирует неизвестный статус из API', () => {
    expect(isRequestStatus('in-progress')).toBe(true)
    expect(isRequestStatus('archived')).toBe(false)
    expect(isRequestStatus(undefined)).toBe(false)
  })
})

describe('роли и права', () => {
  it('клиент не может назначать исполнителя и видеть всех', () => {
    expect(can('client', 'requests.assign')).toBe(false)
    expect(can('client', 'requests.viewAll')).toBe(false)
    expect(can('client', 'requests.viewOwn')).toBe(true)
  })

  it('агент не управляет пользователями', () => {
    expect(can('agent', 'users.manage')).toBe(false)
    expect(can('agent', 'requests.assign')).toBe(false)
  })

  it('оператор назначает, но не управляет пользователями', () => {
    expect(can('operator', 'requests.assign')).toBe(true)
    expect(can('operator', 'users.manage')).toBe(false)
  })

  it('администратор может всё ключевое', () => {
    expect(can('admin', 'users.manage')).toBe(true)
    expect(can('admin', 'requests.assign')).toBe(true)
  })

  it('неизвестная роль нормализуется в client', () => {
    expect(normalizeRole('superuser')).toBe('client')
    expect(normalizeRole(null)).toBe('client')
  })
})
