import { describe, expect, it } from 'vitest'
import { resolveApiError } from '../../app/utils/apiErrors'

describe('BUG-5: сообщения об ошибках API', () => {
  it('409 объясняет конфликт версий', () => {
    const error = { statusCode: 409, data: { message: 'Заявку уже изменил другой пользователь.' } }
    const resolved = resolveApiError(error)
    expect(resolved.statusCode).toBe(409)
    expect(resolved.message).toContain('другой пользователь')
    expect(resolved.retryable).toBe(false)
  })

  it('401 просит войти повторно', () => {
    const resolved = resolveApiError({ statusCode: 401 })
    expect(resolved.title).toBe('Требуется вход')
    expect(resolved.retryable).toBe(false)
  })

  it('500 retryable и не светит серверное сообщение', () => {
    const resolved = resolveApiError({ statusCode: 500, message: 'stacktrace secret' })
    expect(resolved.title).toBe('Ошибка сервера')
    expect(resolved.message).not.toContain('stacktrace')
    expect(resolved.retryable).toBe(true)
  })

  it('403 не предлагает повтор', () => {
    expect(resolveApiError({ statusCode: 403 }).retryable).toBe(false)
  })
})
