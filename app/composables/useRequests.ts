import { createLatestWins } from '~/utils/latest'
import type {
  ApiCommentResponse,
  ApiCustomer,
  ApiEntityListResponse,
  ApiListResponse,
  ApiRequestDetail,
  ApiRequestPatch,
  ApiUser
} from '~/types/api'
import type { Comment, RequestDetail, RequestListMeta, RequestSummary } from '~/types/request'
import { initialsFrom, mapRequestDetail, mapRequestSummary } from '~/utils/apiMappers'

export interface RequestListFilters {
  q: string
  status: string
  priority: string
  assignee: string
  customer: string
  category: string
  sort: string
  page: number
  perPage: number
}

export interface RequestListResult {
  items: RequestSummary[]
  meta: RequestListMeta
}

export interface DictionaryLists {
  customers: ApiCustomer[]
  users: ApiUser[]
  categories: { id: string; name: string }[]
}

export interface RequestCreateInput {
  title: string
  description?: string
  priority?: string
  category_id?: string | null
  customer_id?: string | null
}

/** На SSR нужен useRequestFetch (cookie сессии), на клиенте — $api с обработкой 401. */
function apiFetch() {
  if (import.meta.server) return useRequestFetch()
  return useNuxtApp().$api as typeof $fetch
}

export function buildRequestQuery(filters: RequestListFilters, q: string): Record<string, string | number> {
  const query: Record<string, string | number> = {
    page: filters.page,
    per_page: filters.perPage,
    sort: filters.sort
  }
  if (q.trim()) query.q = q.trim()
  if (filters.status !== 'all') query.status = filters.status
  if (filters.priority !== 'all') query.priority = filters.priority
  if (filters.assignee !== 'all') query.assignee = filters.assignee
  if (filters.customer !== 'all') query.customer = filters.customer
  if (filters.category !== 'all') query.category = filters.category
  return query
}

export async function loadDictionaries(): Promise<DictionaryLists> {
  const fetcher = apiFetch()
  const [customers, users, categories] = await Promise.all([
    fetcher<ApiEntityListResponse<ApiCustomer>>('/api/customers'),
    fetcher<ApiEntityListResponse<ApiUser>>('/api/users'),
    fetcher<ApiEntityListResponse<{ id: string; name: string }>>('/api/categories')
  ])
  return { customers: customers.items, users: users.items, categories: categories.items }
}

export async function loadRequestsList(
  filters: RequestListFilters,
  q: string,
  scenario?: string
): Promise<RequestListResult> {
  const fetcher = apiFetch()
  const query = buildRequestQuery(filters, q)
  if (scenario) query.scenario = scenario
  const [page, dictionaries] = await Promise.all([
    fetcher<ApiListResponse<ApiRequestDetail>>('/api/requests', { query }),
    loadDictionaries()
  ])
  return {
    items: page.items.map((item) =>
      mapRequestSummary(item, dictionaries.customers, dictionaries.users, dictionaries.categories)
    ),
    meta: {
      total: page.meta.total,
      page: page.meta.page,
      perPage: page.meta.per_page,
      pages: page.meta.pages
    }
  }
}

export async function loadRequestDetail(id: string, scenario?: string): Promise<RequestDetail> {
  const fetcher = apiFetch()
  const [detail, dictionaries] = await Promise.all([
    fetcher<ApiRequestDetail>(`/api/requests/${id}`, { query: scenario ? { scenario } : undefined }),
    loadDictionaries()
  ])
  return mapRequestDetail(detail, dictionaries.customers, dictionaries.users, dictionaries.categories)
}

export function useRequests() {
  return { fetchList: loadRequestsList, fetchDetail: loadRequestDetail }
}

export function useRequestList(filters: RequestListFilters, debouncedQuery: Ref<string>, scenario: Ref<string>) {
  const watched = computed(() => ({
    ...buildRequestQuery(filters, debouncedQuery.value),
    scenario: scenario.value
  }))

  // latest-wins: ответ по устаревшему запросу не перетирает более новый результат.
  const latest = createLatestWins<RequestListResult>()
  let last: RequestListResult | undefined

  return useAsyncData<RequestListResult>(
    'requests-list',
    async () => {
      const result = await latest(() => loadRequestsList(filters, debouncedQuery.value, scenario.value))
      if (result) last = result
      return last!
    },
    { watch: [watched] }
  )
}

export function useRequestDetail(id: Ref<string>, scenario: Ref<string>) {
  const watched = computed(() => ({ id: id.value, scenario: scenario.value }))
  return useAsyncData<RequestDetail>(
    `request-detail-${id.value}`,
    () => loadRequestDetail(id.value, scenario.value),
    { watch: [watched] }
  )
}

export interface RequestPatchInput extends ApiRequestPatch {
  /** Тестовый переключатель сбоев (?fault=...), используется только в E2E. */
  scenario?: string
}

export interface RequestMutationResult {
  detail: RequestDetail
  dictionaries: DictionaryLists
}

export async function patchRequest(id: string, patch: RequestPatchInput): Promise<RequestMutationResult> {
  const { scenario, ...body } = patch
  // Мутации идут через $api, чтобы 401 обрабатывался единообразно (BUG-4).
  const fetcher = apiFetch()
  const [detail, dictionaries] = await Promise.all([
    fetcher<ApiRequestDetail>(`/api/requests/${id}`, { method: 'PATCH', body, query: scenario ? { fault: scenario } : undefined }),
    loadDictionaries()
  ])
  return {
    detail: mapRequestDetail(detail, dictionaries.customers, dictionaries.users, dictionaries.categories),
    dictionaries
  }
}

export async function postComment(
  id: string,
  body: string,
  _author?: string,
  scenario?: string
): Promise<Comment> {
  const response = await $fetch<ApiCommentResponse>(`/api/requests/${id}/comments`, {
    method: 'POST',
    body: { body },
    query: scenario ? { mutate: scenario } : undefined
  })
  return {
    id: response.comment.id,
    author: response.comment.author,
    initials: initialsFrom(response.comment.author),
    createdAt: response.comment.created_at,
    body: response.comment.body,
    internal: response.comment.internal
  }
}

export async function createRequest(input: RequestCreateInput): Promise<RequestDetail> {
  const [detail, dictionaries] = await Promise.all([
    $fetch<ApiRequestDetail>('/api/requests', { method: 'POST', body: input }),
    loadDictionaries()
  ])
  return mapRequestDetail(detail, dictionaries.customers, dictionaries.users, dictionaries.categories)
}





