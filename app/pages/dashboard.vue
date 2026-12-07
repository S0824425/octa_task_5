<script setup lang="ts">
import type { RequestListFilters } from '~/composables/useRequests'
import { loadRequestsList } from '~/composables/useRequests'
import { resolveApiError } from '~/utils/apiErrors'

useHead({ title: 'Обзор — WorkFlow' })



const baseFilters: RequestListFilters = {
  q: '',
  status: 'all',
  priority: 'all',
  assignee: 'all',
  customer: 'all',
  category: 'all',
  sort: 'updated_desc',
  page: 1,
  perPage: 6
}

const { data, pending, error, refresh } = await useAsyncData('dashboard-summary', async () => {
  const [page, all] = await Promise.all([
    loadRequestsList(baseFilters, ''),
    loadRequestsList({ ...baseFilters, page: 1, perPage: 50 }, '')
  ])
  const count = (statuses: string[]) => all.items.filter((item) => statuses.includes(item.status)).length
  return {
    items: page.items,
    stats: {
      new: count(['new']),
      'in-progress': count(['in-progress', 'assigned']),
      waiting: count(['waiting']),
      resolved: count(['resolved', 'closed'])
    }
  }
})

const items = computed(() => data.value?.items ?? [])
const loading = computed(() => pending.value)
const resolvedError = computed(() => (error.value ? resolveApiError(error.value) : null))
const countData = computed(() => data.value?.stats ?? { new: 0, 'in-progress': 0, waiting: 0, resolved: 0 })

const stats = computed(() => [
  { id: 'new', label: 'Новые заявки', value: countData.value.new, hint: 'Ожидают назначения', accent: 'var(--octagon-status-new-fg)' },
  { id: 'in-progress', label: 'В работе', value: countData.value['in-progress'], hint: 'Назначены исполнителям', accent: 'var(--octagon-status-in-progress-fg)' },
  { id: 'waiting', label: 'Ожидают ответа', value: countData.value.waiting, hint: 'Нужна информация', accent: 'var(--octagon-status-waiting-fg)' },
  { id: 'resolved', label: 'Решены', value: countData.value.resolved, hint: 'За эту неделю', accent: 'var(--octagon-status-resolved-fg)' }
])
</script>
<template>
  <div class="wf-dash">
    <div class="wf-dash__inner">
      <header class="wf-dash__head">
        <h1 class="wf-dash__title">Рабочий день под контролем</h1>
        <p class="wf-dash__subtitle">Коротко о том, что требует внимания</p>
      </header>

      <AppErrorState
        v-if="resolvedError"
        :title="resolvedError.title"
        :description="resolvedError.message"
        :retry-label="resolvedError.retryable ? 'Повторить запрос' : undefined"
        @retry="refresh()"
      />

      <template v-else>
        <section class="wf-dash__stats" aria-label="Показатели">
          <StatCard
            v-for="stat in stats"
            :key="stat.id"
            :label="stat.label"
            :value="stat.value"
            :hint="stat.hint"
            :accent="stat.accent"
          />
        </section>

        <section class="wf-dash__panel" aria-labelledby="recent-title">
          <h2 id="recent-title" class="wf-dash__panel-title">Заявки</h2>

          <div class="wf-dash__table-head" aria-hidden="true">
            <span>Номер</span>
            <span>Заявка</span>
            <span>Клиент</span>
            <span>Исполнитель</span>
            <span>Статус</span>
            <span>Приоритет</span>
          </div>

          <div v-if="loading" class="wf-dash__skeleton" aria-hidden="true">
            <span v-for="row in 6" :key="`row-${row}`" class="wf-dash__skeleton-row">
              <span class="wf-dash__bar wf-dash__bar--id" />
              <span class="wf-dash__bar wf-dash__bar--title" />
              <span class="wf-dash__bar wf-dash__bar--short" />
              <span class="wf-dash__bar wf-dash__bar--pill" />
            </span>
          </div>

          <ul v-else class="wf-dash__rows">
            <li v-for="(request, index) in items" :key="request.id">
              <RequestTableRow :request="request" :index="index" />
            </li>
          </ul>
        </section>
      </template>
    </div>
  </div>
</template>

<style scoped>
.wf-dash__inner {
  display: flex;
  flex-direction: column;
  gap: var(--octagon-spacing-lg);
  width: 100%;
  max-width: var(--octagon-content-max);
  margin: 0 auto;
  padding: var(--octagon-spacing-xl) var(--octagon-spacing-2xl) 48px;
}

.wf-dash__title {
  font-size: 28px;
  font-weight: 700;
  line-height: 36px;
}

.wf-dash__subtitle {
  margin-top: 4px;
  font-size: 13px;
  color: var(--octagon-color-text-secondary);
}

.wf-dash__stats {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: var(--octagon-spacing-lg);
}

.wf-dash__panel {
  background: var(--octagon-color-bg-surface);
  border: 1px solid var(--octagon-color-border-default);
  border-radius: var(--octagon-radius-md);
  overflow: hidden;
}

.wf-dash__panel-title {
  padding: var(--octagon-spacing-lg);
  font-size: 14px;
  font-weight: 600;
  line-height: 20px;
  border-bottom: 1px solid var(--octagon-color-border-subtle);
}

.wf-dash__table-head {
  display: grid;
  grid-template-columns: 74px minmax(220px, 1fr) 150px 130px 140px 126px;
  align-items: center;
  gap: var(--octagon-spacing-sm);
  padding: 14px var(--octagon-spacing-lg);
  font-size: 11px;
  font-weight: 600;
  letter-spacing: 0.04em;
  text-transform: uppercase;
  color: var(--octagon-color-text-secondary);
  background: var(--octagon-color-bg-page);
  border-bottom: 1px solid var(--octagon-color-border-default);
}

.wf-dash__rows li:last-child :deep(.wf-row) {
  border-bottom: 0;
}

.wf-dash__rows :deep(.wf-row) {
  grid-template-columns: 74px minmax(220px, 1fr) 150px 130px 140px 126px;
}

.wf-dash__rows :deep(.wf-row__date) {
  display: none;
}

.wf-dash__skeleton {
  display: flex;
  flex-direction: column;
}

.wf-dash__skeleton-row {
  display: flex;
  align-items: center;
  gap: var(--octagon-spacing-md);
  min-height: 64px;
  padding: 0 var(--octagon-spacing-lg);
  border-bottom: 1px solid var(--octagon-color-border-subtle);
}

.wf-dash__bar {
  display: block;
  border-radius: var(--octagon-radius-full);
  background: linear-gradient(90deg, #2b2760 0%, #3b367c 50%, #2b2760 100%);
  background-size: 200% 100%;
  animation: wf-shimmer 1.3s ease-in-out infinite;
}

.wf-dash__bar--id { width: 52px; height: 12px; }
.wf-dash__bar--title { flex: 1; max-width: 360px; height: 14px; }
.wf-dash__bar--short { width: 110px; height: 12px; }
.wf-dash__bar--pill { width: 92px; height: 22px; }

@keyframes wf-shimmer {
  0% { background-position: 200% 0; }
  100% { background-position: -200% 0; }
}

@media (max-width: 1279px) {
  .wf-dash__table-head,
  .wf-dash__rows :deep(.wf-row) {
    grid-template-columns: 64px minmax(180px, 1fr) 130px 120px 128px;
  }

  .wf-dash__table-head :nth-child(4),
  .wf-dash__rows :deep(.wf-row__assignee) {
    display: none;
  }
}

@media (max-width: 900px) {
  .wf-dash__stats {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .wf-dash__table-head {
    display: none;
  }

  .wf-dash__rows :deep(.wf-row) {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
    padding: var(--octagon-spacing-md);
  }

  .wf-dash__rows :deep(.wf-row__main) {
    flex: 1;
  }

  .wf-dash__rows :deep(.wf-row__customer) {
    display: none;
  }
}

@media (max-width: 767px) {
  .wf-dash__inner {
    padding: var(--octagon-spacing-lg) var(--octagon-spacing-lg) 40px;
  }

  .wf-dash__title {
    font-size: 24px;
    line-height: 32px;
  }
}

@media (max-width: 420px) {
  .wf-dash__stats {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>


