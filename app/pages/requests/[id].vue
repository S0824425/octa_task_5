<script setup lang="ts">
import { PRIORITY_OPTIONS, STATUS_OPTIONS } from '~/utils/requestMeta'
import { canTransition } from '#shared/domain/requests'
import type { RequestDetail, RequestPriority, RequestStatus, ToastAction, UserView } from '~/types/request'
import { resolveApiError } from '~/utils/apiErrors'
import { useRequestEntityStore } from '~/stores/requests'
import { useUiPreferencesStore } from '~/stores/ui'

const route = useRoute()
const { show } = useToast()
const { allow, user, logout } = useAuth()
const store = useRequestEntityStore()
const ui = useUiPreferencesStore()

const requestId = computed(() => String(route.params.id))
const mutationFault = computed(() => (typeof route.query.fault === 'string' ? route.query.fault : ''))



const { data: fetched, pending, error, refresh } = await useRequestDetail(requestId, computed(() => ''))

const loading = computed(() => pending.value)
const resolvedError = computed(() => (error.value ? resolveApiError(error.value) : null))
const request = computed(() => store.entity(requestId.value) ?? fetched.value)
const busy = computed(() => store.isPending(requestId.value))

watch(
  fetched,
  (value) => {
    if (value) {
      store.hydrate(value)
      useHead({ title: `${value.title} — WorkFlow` })
    }
  },
  { immediate: true }
)

const { data: dictionaries } = await useAsyncData('request-detail-dictionaries', () => loadDictionaries())
const people = computed<UserView[]>(() =>
  (dictionaries.value?.users ?? []).map((user) => ({ id: user.id, name: user.name, role: user.role, email: user.email }))
)

const assigneeOptions = computed(() => [
  { value: 'none', label: 'Не назначен' },
  ...people.value.map((person) => ({ value: person.id, label: person.name }))
])

const resolveAssignee = (id: string | null): RequestDetail['assignee'] =>
  id ? people.value.find((person) => person.id === id) : undefined

const statusModel = computed({
  get: (): string => request.value?.status ?? 'new',
  set: (value: string) => {
    if (!request.value || value === request.value.status) return
    void changeStatus(value as RequestStatus)
  }
})

const priorityModel = computed({
  get: (): string => request.value?.priority ?? 'normal',
  set: (value: string) => {
    if (!request.value || value === request.value.priority) return
    void changePriority(value as RequestPriority)
  }
})

const assigneeModel = computed({
  get: (): string => request.value?.assignee?.id ?? 'none',
  set: (value: string) => {
    if (!request.value || value === (request.value.assignee?.id ?? 'none')) return
    void changeAssignee(value === 'none' ? null : value)
  }
})

const statusOptions = computed(() => {
  const current = request.value?.status
  return STATUS_OPTIONS.filter((option) => allow('requests.transition') && current && canTransition(current, option.value)).map((option) => ({ value: option.value, label: option.label }))
})

const canEditPriority = computed(() => allow('requests.editAll') || (allow('requests.editOwn') && request.value?.assignee?.id === user.value.id))
const canAssign = computed(() => allow('requests.assign'))
const priorityOptions = PRIORITY_OPTIONS.map((option) => ({ value: option.value, label: option.label }))

function describeError(statusCode: number): string {
  if (statusCode === 409) return 'Конфликт версий — показано актуальное значение.'
  if (statusCode >= 500) return 'Сервис не принял изменение — вернули прежнее значение.'
  return 'Изменение не сохранено — вернули прежнее значение.'
}

async function runMutation(kind: 'status' | 'priority' | 'assignee', value: string | null, label: string): Promise<void> {
  const result = await store.mutate(requestId.value, kind, value, label, resolveAssignee, mutationFault.value || undefined)

  if (!result.ok) {
    // 401 — сессия истекла: очищаем состояние и уводим на логин (BUG-4).
    if (result.error?.statusCode === 401) {
      await logout()
      return
    }
    show({
      message: `${describeError(result.error?.statusCode ?? 0)} ${result.error?.message ?? ''}`.trim(),
      tone: 'error'
    })
    return
  }

  const undoAction: ToastAction | undefined = ui.confirmUndo
    ? {
        label: 'Отменить',
        run: async () => {
          const undo = await store.undoLastChange(resolveAssignee)
          show(
            undo.ok
              ? { message: 'Изменение отменено', tone: 'success' }
              : { message: describeError(undo.error?.statusCode ?? 0), tone: 'error' }
          )
        }
      }
    : undefined

  show({ message: `${label} сохранён`, tone: 'success', action: undoAction })
}
async function changeStatus(next: RequestStatus): Promise<void> {
  await runMutation('status', next, `Статус «${STATUS_OPTIONS.find((option) => option.value === next)?.label ?? next}»`)
}

async function changePriority(next: RequestPriority): Promise<void> {
  await runMutation('priority', next, `Приоритет «${PRIORITY_OPTIONS.find((option) => option.value === next)?.label ?? next}»`)
}

async function changeAssignee(nextId: string | null): Promise<void> {
  const label = nextId ? `Исполнитель «${resolveAssignee(nextId)?.name ?? nextId}»` : 'Исполнитель снят'
  await runMutation('assignee', nextId, label)
}

async function addComment(body: string): Promise<void> {
  const author = request.value?.assignee?.name ?? 'Оператор'
  const result = await store.addComment(requestId.value, body, author)
  show(
    result.ok
      ? { message: 'Комментарий добавлен', tone: 'success' }
      : { message: result.error?.message ?? 'Не удалось добавить комментарий', tone: 'error' }
  )
}
</script>
<template>
  <div class="wf-detail">
    <div class="wf-detail__inner">
      <NuxtLink to="/requests" class="wf-detail__back">
        <AppIcon name="arrow-left" :size="14" />
        К списку заявок
      </NuxtLink>

      <div v-if="loading" class="wf-detail__loading" aria-busy="true">
        <AppSkeleton :rows="3" variant="cards" />
      </div>

      <AppErrorState
        v-else-if="resolvedError"
        :title="resolvedError.title"
        :description="resolvedError.message"
        :retry-label="resolvedError.retryable ? 'Повторить запрос' : 'Вернуться к списку'"
        @retry="resolvedError.retryable ? refresh() : navigateTo('/requests')"
      />

      <template v-else-if="request">
        <header class="wf-detail__head">
          <h1 class="wf-detail__title">{{ request.title }}</h1>
          <p class="wf-detail__meta">{{ request.number }} · создана {{ formatDateTime(request.createdAt) }}</p>
          <div class="wf-detail__badges">
            <AppBadge kind="status" :status="request.status" />
            <AppBadge kind="priority" :priority="request.priority" />
          </div>
        </header>

        <div class="wf-detail__grid">
          <div class="wf-detail__main">
            <section class="wf-detail__panel" aria-labelledby="problem-title">
              <h2 id="problem-title" class="wf-detail__panel-title">Описание проблемы</h2>
              <p class="wf-detail__text">{{ request.description || 'Описание не указано' }}</p>
            </section>

            <section class="wf-detail__panel" aria-labelledby="comments-title">
              <div class="wf-detail__panel-head">
                <h2 id="comments-title" class="wf-detail__panel-title">Комментарии</h2>
                <span class="wf-detail__counter">{{ request.comments.length }}</span>
              </div>
              <RequestComments :comments="request.comments" :busy="busy" @submit="addComment" />
            </section>

            <section class="wf-detail__panel" aria-labelledby="timeline-title">
              <h2 id="timeline-title" class="wf-detail__panel-title">История заявки</h2>
              <RequestTimeline v-if="request.timeline.length > 0" :entries="[...request.timeline].reverse()" />
              <p v-else class="wf-detail__text">История пока пуста.</p>
            </section>
          </div>

          <aside class="wf-detail__side">
            <section class="wf-detail__panel" aria-labelledby="params-title">
              <h2 id="params-title" class="wf-detail__panel-title">Параметры</h2>
              <dl class="wf-detail__params">
                <div>
                  <dt>Клиент</dt>
                  <dd>{{ request.customer?.company ?? '—' }}</dd>
                </div>
                <div>
                  <dt>Исполнитель</dt>
                  <dd>{{ request.assignee?.name ?? 'Не назначен' }}</dd>
                </div>
                <div>
                  <dt>Категория</dt>
                  <dd>{{ request.category?.name ?? '—' }}</dd>
                </div>
                <div>
                  <dt>Создана</dt>
                  <dd>{{ formatDateTime(request.createdAt) }}</dd>
                </div>
                <div>
                  <dt>Срок решения</dt>
                  <dd>{{ request.dueAt ? formatDateTime(request.dueAt) : '—' }}</dd>
                </div>
              </dl>
              <div v-if="statusOptions.length" class="wf-detail__field">
                <span class="wf-detail__label">Статус</span>
                <AppSelect v-if="statusOptions.length" v-model="statusModel" :options="statusOptions" aria-label="Изменить статус" :disabled="busy" />
              </div>
              <div v-if="canEditPriority" class="wf-detail__field">
                <span class="wf-detail__label">Приоритет</span>
                <AppSelect v-if="canEditPriority" v-model="priorityModel" :options="priorityOptions" aria-label="Изменить приоритет" :disabled="busy" />
              </div>
              <div v-if="canAssign" class="wf-detail__field">
                <span class="wf-detail__label">Исполнитель</span>
                <AppSelect v-if="canAssign" v-model="assigneeModel" :options="assigneeOptions" aria-label="Изменить исполнителя" :disabled="busy" />
              </div>
              <p v-if="statusOptions.length || canEditPriority || canAssign" class="wf-detail__status-line" aria-live="polite">{{ busy ? 'Сохраняем изменение…' : 'Изменения сохраняются автоматически' }}</p>
            </section>
          </aside>
        </div>
      </template>
    </div>
  </div>
</template>

<style scoped>
.wf-detail__inner {
  display: flex;
  flex-direction: column;
  gap: var(--octagon-spacing-lg);
  width: 100%;
  max-width: var(--octagon-content-max);
  margin: 0 auto;
  padding: var(--octagon-spacing-xl) var(--octagon-spacing-2xl) 48px;
}

.wf-detail__back {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  width: fit-content;
  font-size: 12px;
  color: var(--octagon-color-text-accent);
}

.wf-detail__back:hover {
  text-decoration: underline;
  text-underline-offset: 3px;
}

.wf-detail__title {
  font-size: 28px;
  font-weight: 700;
  line-height: 36px;
}

.wf-detail__meta {
  margin-top: 4px;
  font-size: 12px;
  color: var(--octagon-color-text-secondary);
}

.wf-detail__badges {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--octagon-spacing-sm);
  margin-top: var(--octagon-spacing-md);
}

.wf-detail__grid {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 340px;
  gap: var(--octagon-spacing-lg);
  align-items: start;
}

.wf-detail__main,
.wf-detail__side {
  display: flex;
  flex-direction: column;
  gap: var(--octagon-spacing-lg);
  min-width: 0;
}

.wf-detail__panel {
  display: flex;
  flex-direction: column;
  gap: var(--octagon-spacing-md);
  padding: var(--octagon-spacing-lg);
  background: var(--octagon-color-bg-surface);
  border: 1px solid var(--octagon-color-border-default);
  border-radius: var(--octagon-radius-md);
}

.wf-detail__panel-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--octagon-spacing-sm);
}

.wf-detail__panel-title {
  font-size: 14px;
  font-weight: 600;
  line-height: 20px;
}

.wf-detail__counter {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 22px;
  height: 20px;
  padding: 0 6px;
  border-radius: var(--octagon-radius-full);
  background: var(--octagon-color-bg-subtle);
  color: var(--octagon-color-text-secondary);
  font-size: 11px;
  font-weight: 600;
}

.wf-detail__text {
  font-size: 13px;
  line-height: 22px;
}

.wf-detail__params {
  display: flex;
  flex-direction: column;
  gap: var(--octagon-spacing-md);
  margin: 0;
}

.wf-detail__params dt {
  font-size: 11px;
  color: var(--octagon-color-text-secondary);
}

.wf-detail__params dd {
  margin: 2px 0 0;
  font-size: 13px;
  font-weight: 500;
}

.wf-detail__field {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.wf-detail__label {
  font-size: 11px;
  font-weight: 600;
  color: var(--octagon-color-text-secondary);
}

.wf-detail__status-line {
  font-size: 11px;
  color: var(--octagon-color-text-secondary);
}

.wf-detail__loading {
  padding: var(--octagon-spacing-lg);
  background: var(--octagon-color-bg-surface);
  border: 1px solid var(--octagon-color-border-default);
  border-radius: var(--octagon-radius-md);
}

@media (max-width: 1023px) {
  .wf-detail__grid {
    grid-template-columns: minmax(0, 1fr);
  }
}

@media (max-width: 767px) {
  .wf-detail__inner {
    padding: var(--octagon-spacing-lg) var(--octagon-spacing-lg) 40px;
  }

  .wf-detail__title {
    font-size: 22px;
    line-height: 30px;
  }
}
</style>


















