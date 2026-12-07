import type { H3Event } from 'h3'

export interface SimulatedFault {
  statusCode: 401 | 500
  message: string
}

/**
 * Позволяет E2E-тестам детерминированно воспроизвести сбой API
 * через query-параметр ?fault=401|500. В обычной работе не используется.
 */
export function failIfConfigured(event: H3Event, fault: SimulatedFault): void {
  const raw = getQuery(event).fault
  if (String(raw) !== String(fault.statusCode)) return
  throw createError({
    statusCode: fault.statusCode,
    statusMessage: fault.statusCode === 401 ? 'Unauthorized' : 'Internal Server Error',
    message: fault.message
  })
}
