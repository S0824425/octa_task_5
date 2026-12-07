import type { ApiComment, ApiRequestDetail } from '~/types/api'
import { buildRequestDetail, seedRequests, type SeedRequest } from './seed'

export interface RequestStoreState {
  requests: SeedRequest[]
  comments: Record<string, ApiComment[]>
  versions: Record<string, number>
}

declare global {
  // eslint-disable-next-line no-var
  var __workflowStore: RequestStoreState | undefined
}

function createState(): RequestStoreState {
  return {
    requests: seedRequests.map((request) => ({ ...request })),
    comments: {},
    versions: {}
  }
}

export function getRequestStore(): RequestStoreState {
  if (!globalThis.__workflowStore) {
    globalThis.__workflowStore = createState()
  }
  return globalThis.__workflowStore
}

export function findStoredRequest(id: string): SeedRequest | undefined {
  return getRequestStore().requests.find((request) => request.id === String(id))
}

export function requestVersion(id: string): number {
  return getRequestStore().versions[id] ?? 0
}

export function bumpVersion(id: string, changes: Partial<SeedRequest>): SeedRequest | undefined {
  const store = getRequestStore()
  const request = store.requests.find((item) => item.id === String(id))
  if (!request) return undefined
  Object.assign(request, changes, { updated_at: new Date().toISOString() })
  store.versions[request.id] = (store.versions[request.id] ?? 0) + 1
  return request
}

export function storedComments(id: string): ApiComment[] {
  const store = getRequestStore()
  if (!store.comments[id]) {
    const request = findStoredRequest(id)
    store.comments[id] = request ? buildRequestDetail(request).comments ?? [] : []
  }
  return store.comments[id]!
}

export function appendComment(id: string, comment: ApiComment): void {
  const store = getRequestStore()
  store.comments[id] = [...storedComments(id), comment]
}

export function storedDetail(id: string): ApiRequestDetail | undefined {
  const request = findStoredRequest(id)
  if (!request) return undefined
  const detail = buildRequestDetail(request)
  return {
    ...detail,
    version: requestVersion(id),
    comments: storedComments(id),
    timeline: detail.timeline ?? []
  }
}
