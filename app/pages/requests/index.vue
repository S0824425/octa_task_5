<script setup lang="ts">
import { PRIORITY_OPTIONS, STATUS_OPTIONS } from '~/utils/requestMeta'
import type { RequestListFilters } from '~/composables/useRequests'
import { resolveApiError } from '~/utils/apiErrors'
import { useRequestEntityStore } from '~/stores/requests'
import { useUiPreferencesStore } from '~/stores/ui'

useHead({ title: 'Заявки — WorkFlow' })

const route = useRoute()
const router = useRouter()
const entityStore = useRequestEntityStore()
const ui = useUiPreferencesStore()
const { allow } = useAuth()

const PER_PAGE = 10

function queryString(key: string): string | undefined {
  const value = route.query[key]
  return typeof value === 'string' && value.length > 0 ? value : undefined
}

function queryPositiveInt(key: string, fallback: number): number {
  const value = Number(route.query[key])
  return Number.isFinite(value) && value > 0 ? Math.floor(value) : fallback
}

const filters = reactive<RequestListFilters>({
  q: queryString('q') ?? '',
  status: queryString('status') ?? 'all',
  priority: queryString('priority') ?? 'all',
  assignee: queryString('assignee') ?? 'all',
  customer: queryString('customer') ?? 'all',
  category: queryString('category') ?? 'all',
  sort: queryString('sort') ?? 'updated_desc',
  page: queryPositiveInt('page', 1),
  perPage: queryPositiveInt('per_page', PER_PAGE)
})

const createOpen = ref(false)

const debouncedQuery = useDebounce(
  computed(() => filters.q),
  350
)

const {
  data: pageData,
  pending,
  error,
  refresh,
  status
} = useRequestList(filters, debouncedQuery, computed(() => ''))

const items = computed(() => entityStore.mergeSummaries(pageData.value?.items ?? []))
const meta = computed(() => pageData.value?.meta ?? { total: 0, page: 1, perPage: PER_PAGE, pages: 0 })
const loading = computed(() => pending.value || status.value === 'pending')
const resolvedError = computed(() => (error.value ? resolveApiError(error.value) : null))
const isEmpty = computed(() => !loading.value && !resolvedError.value && items.value.length === 0)




const isTrulyEmpty = computed(() => isEmpty.value && meta.value.total === 0)


let syncingFromUrl = false
let lastQuery = ''

function toRouteQuery(current: RequestListFilters): Record<string, string> {
  const query: Record<string, string> = {}
  if (current.q.trim()) query.q = current.q.trim()
  if (current.status !== 'all') query.status = current.status
  if (current.priority !== 'all') query.priority = current.priority
  if (current.assignee !== 'all') query.assignee = current.assignee
  if (current.customer !== 'all') query.customer = current.customer
  if (current.category !== 'all') query.category = current.category
  if (current.sort !== 'updated_desc') query.sort = current.sort
  if (current.page > 1) query.page = String(current.page)
  if (current.perPage !== PER_PAGE) query.per_page = String(current.perPage)
  return query
}

function syncUrl(): void {
  if (syncingFromUrl) return
  const next = toRouteQuery(filters)
  const serialized = JSON.stringify(next)
  if (serialized === lastQuery) return
  lastQuery = serialized
  router.replace({ query: next })
}

watch(
  () => ({ ...filters }),
  (current, previous) => {
    const pageChangedByUser =
      previous && (current.status !== previous.status || current.priority !== previous.priority || current.assignee !== previous.assignee || current.customer !== previous.customer || current.category !== previous.category || current.sort !== previous.sort)
    if (pageChangedByUser && current.page !== 1) {
      filters.page = 1
    }
    if (current.q !== previous?.q && current.page !== 1) {
      filters.page = 1
    }
    syncUrl()
  },
  { deep: true }
)

function applyFromUrl(): void {
  syncingFromUrl = true
  const next: RequestListFilters = {
    q: queryString('q') ?? '',
    status: queryString('status') ?? 'all',
    priority: queryString('priority') ?? 'all',
    assignee: queryString('assignee') ?? 'all',
    customer: queryString('customer') ?? 'all',
    category: queryString('category') ?? 'all',
    sort: queryString('sort') ?? 'updated_desc',
    page: queryPositiveInt('page', 1),
    perPage: queryPositiveInt('per_page', PER_PAGE)
  }
  Object.assign(filters, next)
  nextTick(() => {
    syncingFromUrl = false
    lastQuery = JSON.stringify(toRouteQuery(filters))
  })
}

watch(() => route.query, applyFromUrl)

const statusOptions = [{ value: 'all', label: 'Все статусы' }, ...STATUS_OPTIONS.map((option) => ({ value: option.value, label: option.label }))]
const priorityOptions = [{ value: 'all', label: 'Все приоритеты' }, ...PRIORITY_OPTIONS.map((option) => ({ value: option.value, label: option.label }))]
const sortOptions = [
  { value: 'updated_desc', label: 'Сначала новые' },
  { value: 'priority_desc', label: 'По приоритету' },
  { value: 'number_asc', label: 'По номеру' }
]


const { data: dictionaries } = useAsyncData('requests-list-dictionaries', async () => {
  const { loadDictionaries } = await import('~/composables/useRequests')
  return await loadDictionaries()
})

const assigneeOptions = computed(() => [
  { value: 'all', label: 'Все исполнители' },
  ...(dictionaries.value?.users ?? []).map((user) => ({ value: user.id, label: user.name }))
])

function resetFilters(): void {
  Object.assign(filters, {
    q: '',
    status: 'all',
    priority: 'all',
    assignee: 'all',
    customer: 'all',
    category: 'all',
    sort: 'updated_desc',
    page: 1,
    perPage: PER_PAGE
  })
}

async function onCreated(id: string): Promise<void> {
  await refresh()
  await navigateTo(`/requests/${id}`)
}

function goToPage(page: number): void {
  if (page < 1 || page > meta.value.pages) return
  filters.page = page
}

onMounted(() => {
  lastQuery = JSON.stringify(toRouteQuery(filters))
})
</script>

<template>
  <div class="wf-requests">
    <div class="wf-requests__inner">
      <header class="wf-requests__head">
        <div>
          <h1 class="wf-requests__title">Заявки</h1>
          <p class="wf-requests__subtitle">Все обращения команды в одном месте</p>
        </div>
        <AppButton v-if="allow('requests.create')" size="sm" @click="createOpen = true">Создать заявку</AppButton>
      </header>

      <section class="wf-requests__filters" aria-label="Фильтры заявок">
        <label class="wf-requests__field wf-requests__field--search">
          <span class="wf-requests__label">Поиск</span>
          <span class="wf-requests__input-wrap">
            <AppIcon name="search" :size="16" />
            <input v-model="filters.q" type="search" placeholder="Найти по названию, клиенту или номеру" aria-label="Поиск заявок" />
          </span>
        </label>
        <div class="wf-requests__field">
          <span class="wf-requests__label">Статус</span>
          <AppSelect v-model="filters.status" :options="statusOptions" placeholder="Все статусы" aria-label="Фильтр по статусу" compact />
        </div>
        <div class="wf-requests__field">
          <span class="wf-requests__label">Приоритет</span>
          <AppSelect v-model="filters.priority" :options="priorityOptions" placeholder="Все приоритеты" aria-label="Фильтр по приоритету" compact />
        </div>
        <div class="wf-requests__field">
          <span class="wf-requests__label">Исполнитель</span>
          <AppSelect v-model="filters.assignee" :options="assigneeOptions" placeholder="Все исполнители" aria-label="Фильтр по исполнителю" compact />
        </div>
        <div class="wf-requests__field">
          <span class="wf-requests__label">Сортировка</span>
          <AppSelect v-model="filters.sort" :options="sortOptions" placeholder="Сначала новые" aria-label="Сортировка" compact />
        </div>
      </section>

      <section class="wf-requests__panel" :class="{ 'wf-requests__panel--compact': ui.density === 'compact' }" aria-labelledby="requests-list-title">
        <h2 id="requests-list-title" class="sr-only">Список заявок</h2>

        <div class="wf-requests__table-head" aria-hidden="true">
          <span>Номер</span>
          <span>Заявка</span>
          <span>Клиент</span>
          <span>Исполнитель</span>
          <span>Статус</span>
          <span>Приоритет</span>
        </div>

        <AppSkeleton v-if="loading" :rows="8" />

        <AppErrorState
          v-else-if="resolvedError"
          :title="resolvedError.title"
          :description="resolvedError.message"
          :retry-label="resolvedError.retryable ? 'Повторить запрос' : undefined"
          @retry="resolvedError.retryable && refresh()"
        />

        <AppEmptyState
          v-else-if="isEmpty && !isTrulyEmpty"
          title="Ничего не найдено"
          description="Попробуйте изменить поиск или сбросить фильтры."
          icon="search"
          action-label="Сбросить фильтры"
          @action="resetFilters"
        />

        <AppEmptyState
          v-else-if="isEmpty && isTrulyEmpty"
          title="Заявок пока нет"
          description="Здесь появятся обращения команды."
          icon="inbox"
        />

        <ul v-else class="wf-requests__rows">
          <li v-for="request in items" :key="request.id">
            <NuxtLink :to="`/requests/${request.id}`" class="wf-requests__row">
              <span class="wf-requests__row-number">{{ request.number }}</span>
              <span class="wf-requests__row-main">
                <span class="wf-requests__row-title">{{ request.title }}</span>
                <span v-if="ui.showCategory" class="wf-requests__row-category">{{ request.category?.name ?? '—' }}</span>
              </span>
              <span class="wf-requests__row-customer">{{ request.customer?.company ?? '—' }}</span>
              <span class="wf-requests__row-assignee">{{ request.assignee?.name ?? 'Не назначен' }}</span>
              <span class="wf-requests__row-status"><AppBadge kind="status" :status="request.status" /></span>
              <span class="wf-requests__row-priority"><AppBadge kind="priority" :priority="request.priority" /></span>
            </NuxtLink>
          </li>
        </ul>

        <footer v-if="!loading && !resolvedError && items.length > 0" class="wf-requests__pagination">
          <span>Показано {{ (meta.page - 1) * meta.perPage + 1 }} — {{ Math.min(meta.page * meta.perPage, meta.total) }} из {{ meta.total }}</span>
          <div class="wf-requests__pages" aria-label="Страницы">
            <button
              type="button"
              class="wf-requests__page"
              :class="{ 'wf-requests__page--disabled': meta.page <= 1 }"
              :disabled="meta.page <= 1"
              @click="goToPage(meta.page - 1)"
            >
              Назад
            </button>
            <span v-for="pageNumber in meta.pages" :key="`page-${pageNumber}`">
              <button
                type="button"
                class="wf-requests__page"
                :class="{ 'wf-requests__page--active': meta.page === pageNumber }"
                :aria-current="meta.page === pageNumber ? 'page' : undefined"
                @click="goToPage(pageNumber)"
              >
                {{ pageNumber }}
              </button>
            </span>
            <button
              type="button"
              class="wf-requests__page"
              :class="{ 'wf-requests__page--disabled': meta.page >= meta.pages }"
              :disabled="meta.page >= meta.pages"
              @click="goToPage(meta.page + 1)"
            >
              Далее
            </button>
          </div>
        </footer>
      </section>
    </div>

    <RequestCreateModal v-model:open="createOpen" @created="onCreated" />
  </div>
</template>

<style scoped>
.wf-requests__inner {
  display: flex;
  flex-direction: column;
  gap: var(--octagon-spacing-lg);
  width: 100%;
  max-width: var(--octagon-content-max);
  margin: 0 auto;
  padding: var(--octagon-spacing-xl) var(--octagon-spacing-2xl) 48px;
}

.wf-requests__head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: var(--octagon-spacing-lg);
  flex-wrap: wrap;
}

.wf-requests__title {
  font-size: 28px;
  font-weight: 700;
  line-height: 36px;
}

.wf-requests__subtitle {
  margin-top: 4px;
  font-size: 13px;
  color: var(--octagon-color-text-secondary);
}

.wf-requests__filters {
  display: grid;
  grid-template-columns: minmax(220px, 1.6fr) repeat(4, minmax(140px, 1fr));
  align-items: end;
  gap: var(--octagon-spacing-md);
  padding: var(--octagon-spacing-lg);
  background: var(--octagon-color-bg-surface);
  border: 1px solid var(--octagon-color-border-default);
  border-radius: var(--octagon-radius-md);
}

.wf-requests__field {
  display: flex;
  flex-direction: column;
  gap: 6px;
  min-width: 0;
}

.wf-requests__label {
  font-size: 11px;
  font-weight: 600;
  color: var(--octagon-color-text-secondary);
}

.wf-requests__input-wrap {
  display: flex;
  align-items: center;
  gap: var(--octagon-spacing-sm);
  height: 40px;
  padding: 0 var(--octagon-spacing-md);
  background: var(--octagon-color-bg-page);
  border: 1px solid var(--octagon-color-border-default);
  border-radius: var(--octagon-radius-md);
  color: var(--octagon-color-text-secondary);
  transition: border-color 0.15s ease;
}

.wf-requests__input-wrap:focus-within {
  border-color: var(--octagon-color-text-accent);
  box-shadow: 0 0 0 3px rgba(121, 206, 232, 0.16);
}

.wf-requests__input-wrap input {
  flex: 1;
  min-width: 0;
  height: 100%;
  background: transparent;
  border: 0;
  color: var(--octagon-color-text-primary);
  font-size: 13px;
  outline: none;
}

.wf-requests__input-wrap input::placeholder {
  color: var(--octagon-color-text-secondary);
}

.wf-requests__panel {
  background: var(--octagon-color-bg-surface);
  border: 1px solid var(--octagon-color-border-default);
  border-radius: var(--octagon-radius-md);
  overflow: hidden;
}

.wf-requests__table-head,
.wf-requests__row {
  display: grid;
  grid-template-columns: 84px minmax(220px, 1fr) 150px 140px 130px 126px;
  align-items: center;
  gap: var(--octagon-spacing-sm);
}

.wf-requests__table-head {
  padding: 14px var(--octagon-spacing-lg);
  font-size: 11px;
  font-weight: 600;
  letter-spacing: 0.04em;
  text-transform: uppercase;
  color: var(--octagon-color-text-secondary);
  background: var(--octagon-color-bg-page);
  border-bottom: 1px solid var(--octagon-color-border-default);
}

.wf-requests__row {
  min-height: 60px;
  padding: 0 var(--octagon-spacing-lg);
  border-bottom: 1px solid var(--octagon-color-border-subtle);
  transition: background-color 0.12s ease;
}

.wf-requests__rows li:last-child .wf-requests__row {
  border-bottom: 0;
}

.wf-requests__row:hover {
  background: var(--octagon-color-bg-subtle);
}

.wf-requests__row:focus-visible {
  outline: none;
  box-shadow: inset 0 0 0 2px var(--octagon-color-text-accent);
}

.wf-requests__row-number {
  font-size: 12px;
  font-weight: 600;
  color: var(--octagon-color-text-secondary);
}

.wf-requests__row-main {
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
}

.wf-requests__row-title {
  font-size: 14px;
  font-weight: 500;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.wf-requests__row-category {
  font-size: 11px;
  color: var(--octagon-color-text-secondary);
}

.wf-requests__row-customer,
.wf-requests__row-assignee {
  font-size: 12px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.wf-requests__row-assignee {
  color: var(--octagon-color-text-secondary);
}

.wf-requests__pagination {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--octagon-spacing-md);
  padding: var(--octagon-spacing-md) var(--octagon-spacing-lg);
  border-top: 1px solid var(--octagon-color-border-subtle);
  font-size: 11px;
  color: var(--octagon-color-text-secondary);
}

.wf-requests__pages {
  display: flex;
  align-items: center;
  gap: 6px;
}

.wf-requests__page {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 32px;
  height: 32px;
  padding: 0 8px;
  background: transparent;
  border: 1px solid var(--octagon-color-border-default);
  border-radius: var(--octagon-radius-md);
  color: var(--octagon-color-text-secondary);
  font-size: 12px;
  cursor: pointer;
}

.wf-requests__page:hover:not(:disabled) {
  border-color: var(--octagon-color-border-strong);
  color: var(--octagon-color-text-primary);
}

.wf-requests__page--active {
  background: var(--octagon-color-bg-subtle);
  border-color: var(--octagon-color-border-strong);
  color: var(--octagon-color-text-primary);
}

.wf-requests__page--disabled,
.wf-requests__page:disabled {
  color: var(--octagon-color-text-disabled);
  cursor: not-allowed;
}

@media (max-width: 1279px) {
  .wf-requests__filters {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .wf-requests__field--search {
    grid-column: 1 / -1;
  }

  .wf-requests__table-head,
  .wf-requests__row {
    grid-template-columns: 76px minmax(180px, 1fr) 130px 120px 118px;
  }

  .wf-requests__table-head :nth-child(6),
  .wf-requests__row-priority {
    display: none;
  }
}

@media (max-width: 900px) {
  .wf-requests__table-head {
    display: none;
  }

  .wf-requests__row {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
    padding: var(--octagon-spacing-md);
  }

  .wf-requests__row-main {
    flex: 1;
  }

  .wf-requests__row-customer,
  .wf-requests__row-assignee {
    display: none;
  }
}

@media (max-width: 767px) {
  .wf-requests__inner {
    padding: var(--octagon-spacing-lg) var(--octagon-spacing-lg) 40px;
  }

  .wf-requests__title {
    font-size: 24px;
    line-height: 32px;
  }

  .wf-requests__filters {
    grid-template-columns: minmax(0, 1fr);
    padding: var(--octagon-spacing-md);
  }

  .wf-requests__pagination {
    flex-direction: column;
    align-items: flex-start;
  }
}
</style>










