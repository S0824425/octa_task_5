import { beforeEach, describe, expect, it, vi } from 'vitest'
import { createPinia, setActivePinia } from 'pinia'
import type { RequestDetail } from '../../app/types/request'

const patchRequest = vi.fn()
const loadRequestDetail = vi.fn()

vi.mock('../../app/composables/useRequests', () => ({
  patchRequest: (...args: unknown[]) => patchRequest(...args),
  loadRequestDetail: (...args: unknown[]) => loadRequestDetail(...args),
  postComment: vi.fn()
}))

const { useRequestEntityStore } = await import('../../app/stores/requests')

function makeDetail(overrides: Partial<RequestDetail> = {}): RequestDetail {
  return {
    id: '1042',
    number: '#1042',
    title: 'Не работает доступ к CRM',
    status: 'in-progress',
    priority: 'high',
    createdAt: '2026-12-02T08:12:00+10:00',
    updatedAt: '2026-12-02T13:14:00+10:00',
    tags: [],
    description: 'Описание',
    version: 3,
    timeline: [],
    comments: [],
    ...overrides
  }
}

function httpError(statusCode: number) {
  return Object.assign(new Error(`HTTP ${statusCode}`), { statusCode, data: { message: `HTTP ${statusCode}` } })
}

beforeEach(() => {
  setActivePinia(createPinia())
  patchRequest.mockReset()
  loadRequestDetail.mockReset()
})

describe('BUG-5: синхронизация состояния после ошибок API', () => {
  it('409 откатывает optimistic priority и подтягивает серверную версию', async () => {
    const store = useRequestEntityStore()
    store.hydrate(makeDetail())

    patchRequest.mockRejectedValueOnce(httpError(409))
    loadRequestDetail.mockResolvedValueOnce(makeDetail({ priority: 'critical', version: 9 }))

    const result = await store.mutate('1042', 'priority', 'low', 'Приоритет')

    expect(result.ok).toBe(false)
    expect(result.error?.statusCode).toBe(409)
    expect(store.entity('1042')?.priority).toBe('critical')
    expect(store.versions['1042']).toBe(9)
  })

  it('500 откатывает значение к предыдущему', async () => {
    const store = useRequestEntityStore()
    store.hydrate(makeDetail({ status: 'new' }))

    patchRequest.mockRejectedValueOnce(httpError(500))
    const result = await store.mutate('1042', 'status', 'assigned', 'Статус')

    expect(result.ok).toBe(false)
    expect(store.entity('1042')?.status).toBe('new')
    expect(store.isPending('1042')).toBe(false)
  })

  it('401 откатывает и помечает ошибку', async () => {
    const store = useRequestEntityStore()
    store.hydrate(makeDetail({ priority: 'normal' }))

    patchRequest.mockRejectedValueOnce(httpError(401))
    const result = await store.mutate('1042', 'priority', 'critical', 'Приоритет')

    expect(result.ok).toBe(false)
    expect(result.error?.statusCode).toBe(401)
    expect(store.entity('1042')?.priority).toBe('normal')
  })

  it('после успешного изменения Undo возвращает прежнее значение', async () => {
    const store = useRequestEntityStore()
    store.hydrate(makeDetail({ priority: 'high' }))

    patchRequest.mockResolvedValueOnce({ detail: makeDetail({ priority: 'low', version: 4 }), dictionaries: {} })
    await store.mutate('1042', 'priority', 'low', 'Приоритет')
    expect(store.entity('1042')?.priority).toBe('low')

    patchRequest.mockResolvedValueOnce({ detail: makeDetail({ priority: 'high', version: 5 }), dictionaries: {} })
    const undo = await store.undoLastChange()

    expect(undo.ok).toBe(true)
    expect(store.entity('1042')?.priority).toBe('high')
  })
})

describe('сброс состояния при logout', () => {
  it('store сбрасывается до пустого состояния', () => {
    const store = useRequestEntityStore()
    store.hydrate(makeDetail())
    store.$reset()
    expect(store.entity('1042')).toBeUndefined()
  })
})
