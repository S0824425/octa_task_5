<script setup lang="ts">
import type { ApiUserAdmin } from '~/types/api'
import { ROLE_LABELS, USER_ROLES, type UserRole } from '#shared/domain/roles'
import { resolveApiError } from '~/utils/apiErrors'

useHead({ title: 'Пользователи — WorkFlow' })

const { show } = useToast()

const requestFetch = useRequestFetch()
const { data, pending, error, refresh } = await useAsyncData('admin-users', () =>
  requestFetch<{ items: ApiUserAdmin[] }>('/api/admin/users')
)

const users = computed(() => data.value?.items ?? [])
const loading = computed(() => pending.value)
const resolvedError = computed(() => (error.value ? resolveApiError(error.value) : null))

const roleOptions = USER_ROLES.map((role) => ({ value: role, label: ROLE_LABELS[role] }))
const filterRole = ref<string>('all')
const roleFilterOptions = [{ value: 'all', label: 'Все роли' }, ...roleOptions]

const filtered = computed(() =>
  filterRole.value === 'all' ? users.value : users.value.filter((user) => user.role === filterRole.value)
)

const createOpen = ref(false)
const creating = ref(false)
const form = reactive({ name: '', email: '', password: '', role: 'agent' as UserRole, customer_id: '' })
const formError = ref('')

function describeRole(role: string): string {
  return ROLE_LABELS[role as UserRole] ?? role
}

async function createUser(): Promise<void> {
  formError.value = ''
  creating.value = true
  try {
    await $fetch('/api/admin/users', {
      method: 'POST',
      body: {
        name: form.name.trim(),
        email: form.email.trim(),
        password: form.password,
        role: form.role,
        customer_id: form.role === 'client' ? form.customer_id || null : null
      }
    })
    createOpen.value = false
    form.name = ''
    form.email = ''
    form.password = ''
    form.role = 'agent'
    form.customer_id = ''
    await refresh()
    show({ message: 'Пользователь создан', tone: 'success' })
  } catch (err) {
    formError.value = resolveApiError(err, 'Не удалось создать пользователя.').message
  } finally {
    creating.value = false
  }
}

async function toggleActive(user: ApiUserAdmin): Promise<void> {
  try {
    await $fetch(`/api/admin/users/${user.id}`, {
      method: 'PATCH',
      body: { is_active: !user.is_active }
    })
    await refresh()
    show({ message: user.is_active ? 'Пользователь деактивирован' : 'Пользователь активирован', tone: 'success' })
  } catch (err) {
    show({ message: resolveApiError(err).message, tone: 'error' })
  }
}

async function changeRole(user: ApiUserAdmin, role: string): Promise<void> {
  if (role === user.role) return
  try {
    await $fetch(`/api/admin/users/${user.id}`, { method: 'PATCH', body: { role } })
    await refresh()
    show({ message: `Роль обновлена: ${describeRole(role)}`, tone: 'success' })
  } catch (err) {
    show({ message: resolveApiError(err).message, tone: 'error' })
  }
}
</script>

<template>
  <div class="wf-admin">
    <div class="wf-admin__inner">
      <header class="wf-admin__head">
        <div>
          <h1 class="wf-admin__title">Пользователи</h1>
          <p class="wf-admin__subtitle">Управление доступом и ролями</p>
        </div>
        <AppButton size="sm" @click="createOpen = true">Добавить пользователя</AppButton>
      </header>

      <AppErrorState
        v-if="resolvedError"
        :title="resolvedError.title"
        :description="resolvedError.message"
        @retry="refresh()"
      />

      <template v-else>
        <div class="wf-admin__filters">
          <AppSelect v-model="filterRole" :options="roleFilterOptions" aria-label="Фильтр по роли" compact />
        </div>

        <section class="wf-admin__panel">
          <div class="wf-admin__table-head" aria-hidden="true">
            <span>Имя</span>
            <span>Почта</span>
            <span>Роль</span>
            <span>Статус</span>
            <span>Действия</span>
          </div>

          <div v-if="loading" class="wf-admin__skeleton">
            <span v-for="row in 5" :key="`row-${row}`" class="wf-admin__skeleton-row" />
          </div>

          <ul v-else class="wf-admin__rows">
            <li v-for="user in filtered" :key="user.id" class="wf-admin__row">
              <span class="wf-admin__name">
                <AppAvatar :initials="user.name.slice(0, 2).toUpperCase()" :color="user.avatar_color" :size="28" />
                {{ user.name }}
              </span>
              <span class="wf-admin__email">{{ user.email }}</span>
              <span class="wf-admin__role">
                <span class="wf-admin__role-badge">{{ describeRole(user.role) }}</span>
                <AppSelect
                  class="wf-admin__role-select"
                  :model-value="user.role"
                  :options="roleOptions"
                  :aria-label="`Изменить роль: ${user.name}`"
                  compact
                  @update:model-value="changeRole(user, $event)"
                />
              </span>
              <span class="wf-admin__status" :class="{ 'wf-admin__status--off': !user.is_active }">
                {{ user.is_active ? 'Активен' : 'Деактивирован' }}
              </span>
              <span class="wf-admin__actions">
                <AppButton variant="secondary" size="sm" @click="toggleActive(user)">
                  {{ user.is_active ? 'Деактивировать' : 'Активировать' }}
                </AppButton>
              </span>
            </li>
          </ul>
        </section>
      </template>
    </div>

    <AppModal v-model:open="createOpen" title="Новый пользователь" description="Пароль можно передать сотруднику и сменить позже.">
      <form id="create-user-form" class="wf-admin__form" @submit.prevent="createUser">
        <p v-if="formError" class="wf-admin__error" role="alert">{{ formError }}</p>
        <AppField v-model="form.name" label="Имя и фамилия" name="name" required />
        <AppField v-model="form.email" label="Электронная почта" type="email" name="email" required />
        <AppField v-model="form.password" label="Пароль" type="password" name="password" hint="Минимум 6 символов" required />
        <div class="wf-admin__field">
          <span class="wf-admin__label">Роль</span>
          <AppSelect v-model="form.role" :options="roleOptions" aria-label="Роль нового пользователя" />
        </div>
        <AppField
          v-if="form.role === 'client'"
          v-model="form.customer_id"
          label="ID клиента"
          name="customer"
          hint="Например c-1"
        />
      </form>
      <template #footer>
        <AppButton variant="secondary" @click="createOpen = false">Отмена</AppButton>
        <AppButton type="submit" form="create-user-form" :loading="creating">Создать</AppButton>
      </template>
    </AppModal>
  </div>
</template>

<style scoped>
.wf-admin__inner {
  display: flex;
  flex-direction: column;
  gap: var(--octagon-spacing-lg);
  width: 100%;
  max-width: var(--octagon-content-max);
  margin: 0 auto;
  padding: var(--octagon-spacing-xl) var(--octagon-spacing-2xl) 48px;
}

.wf-admin__head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: var(--octagon-spacing-lg);
  flex-wrap: wrap;
}

.wf-admin__title {
  font-size: 28px;
  font-weight: 700;
  line-height: 36px;
}

.wf-admin__subtitle {
  margin-top: 4px;
  font-size: 13px;
  color: var(--octagon-color-text-secondary);
}

.wf-admin__filters {
  display: flex;
  gap: var(--octagon-spacing-md);
}

.wf-admin__panel {
  background: var(--octagon-color-bg-surface);
  border: 1px solid var(--octagon-color-border-default);
  border-radius: var(--octagon-radius-md);
  overflow: hidden;
}

.wf-admin__table-head,
.wf-admin__row {
  display: grid;
  grid-template-columns: minmax(180px, 1.2fr) minmax(180px, 1fr) 190px 140px 170px;
  align-items: center;
  gap: var(--octagon-spacing-sm);
}

.wf-admin__table-head {
  padding: 14px var(--octagon-spacing-lg);
  font-size: 11px;
  font-weight: 600;
  letter-spacing: 0.04em;
  text-transform: uppercase;
  color: var(--octagon-color-text-secondary);
  background: var(--octagon-color-bg-page);
  border-bottom: 1px solid var(--octagon-color-border-default);
}

.wf-admin__row {
  min-height: 64px;
  padding: 8px var(--octagon-spacing-lg);
  border-bottom: 1px solid var(--octagon-color-border-subtle);
}

.wf-admin__rows li:last-child {
  border-bottom: 0;
}

.wf-admin__name {
  display: flex;
  align-items: center;
  gap: var(--octagon-spacing-sm);
  font-size: 13px;
  font-weight: 500;
}

.wf-admin__email {
  font-size: 12px;
  color: var(--octagon-color-text-secondary);
  overflow: hidden;
  text-overflow: ellipsis;
}

.wf-admin__role {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.wf-admin__role-badge {
  font-size: 11px;
  color: var(--octagon-color-text-secondary);
}

.wf-admin__status {
  font-size: 12px;
  color: var(--octagon-status-resolved-fg);
}

.wf-admin__status--off {
  color: var(--octagon-status-escalated-fg);
}

.wf-admin__skeleton {
  display: flex;
  flex-direction: column;
}

.wf-admin__skeleton-row {
  height: 64px;
  border-bottom: 1px solid var(--octagon-color-border-subtle);
  background: linear-gradient(90deg, #2b2760 0%, #3b367c 50%, #2b2760 100%);
  background-size: 200% 100%;
  animation: wf-admin-shimmer 1.3s infinite;
  opacity: 0.25;
}

@keyframes wf-admin-shimmer {
  0% { background-position: 200% 0; }
  100% { background-position: -200% 0; }
}

.wf-admin__form {
  display: flex;
  flex-direction: column;
  gap: var(--octagon-spacing-md);
}

.wf-admin__field {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.wf-admin__label {
  font-size: 12px;
  font-weight: 600;
}

.wf-admin__error {
  padding: 10px 12px;
  border-radius: var(--octagon-radius-md);
  background: rgba(73, 41, 64, 0.6);
  color: var(--octagon-status-escalated-fg);
  font-size: 12px;
}

@media (max-width: 1100px) {
  .wf-admin__table-head {
    display: none;
  }

  .wf-admin__row {
    display: flex;
    flex-wrap: wrap;
    gap: var(--octagon-spacing-sm);
  }

  .wf-admin__email {
    flex-basis: 100%;
  }
}

@media (max-width: 767px) {
  .wf-admin__inner {
    padding: var(--octagon-spacing-lg) var(--octagon-spacing-lg) 40px;
  }

  .wf-admin__title {
    font-size: 24px;
  }
}
</style>


