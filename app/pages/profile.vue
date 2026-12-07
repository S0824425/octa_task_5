<script setup lang="ts">
import type { SessionUser } from '#shared/types/session'
import { resolveApiError } from '~/utils/apiErrors'
useHead({ title: 'Профиль — WorkFlow' })

const { user, logout, roleLabel } = useAuth()
const session = useState<SessionUser | null>('auth:session', () => null)
const ui = useUiPreferencesStore()
const { show } = useToast()

const name = ref(user.value.name)
const email = ref(user.value.email)
const displayName = ref(user.value.name)
const errors = ref<{ name?: string; email?: string }>({})
const saving = ref(false)

const densityOptions = [
  { value: 'comfortable', label: 'Обычный' },
  { value: 'compact', label: 'Компактный' }
]

const densityModel = computed({
  get: (): string => ui.density,
  set: (value: string) => ui.setDensity(value === 'compact' ? 'compact' : 'comfortable')
})

async function onLogout(): Promise<void> {
  await logout()
}

function validate(): boolean {
  const next: typeof errors.value = {}
  if (name.value.trim().length < 2) next.name = 'Укажите имя'
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.value.trim())) next.email = 'Проверьте формат почты'
  errors.value = next
  return Object.keys(next).length === 0
}

async function save(): Promise<void> {
  if (!validate()) return
  saving.value = true
  try {
    const response = await $fetch<{ user: SessionUser }>('/api/auth/me', {
      method: 'PATCH',
      body: { name: name.value.trim() }
    })
    const current = session.value
    if (current) {
      session.value = { ...current, name: response.user.name, initials: response.user.initials }
    }
    displayName.value = response.user.name
    show({ message: 'Изменения сохранены', tone: 'success' })
  } catch (error) {
    const resolved = resolveApiError(error)
    show({ message: resolved.message, tone: 'error' })
  } finally {
    saving.value = false
  }
}
</script>

<template>
  <div class="wf-profile">
    <div class="wf-profile__inner">
      <header class="wf-profile__head">
        <h1 class="wf-profile__title">Профиль</h1>
        <p class="wf-profile__subtitle">Ваши данные и настройки интерфейса</p>
      </header>

      <div class="wf-profile__grid">
        <section class="wf-profile__panel" aria-labelledby="profile-data-title">
          <h2 id="profile-data-title" class="wf-profile__panel-title">Данные профиля</h2>
          <form class="wf-profile__form" novalidate @submit.prevent="save">
            <AppField v-model="name" label="Имя" name="name" autocomplete="name" :error="errors.name" required />
            <AppField :model-value="email" label="Электронная почта" type="email" name="email" autocomplete="email" disabled hint="Почту меняет администратор" />
            <p class="wf-profile__role">Роль: {{ roleLabel.toLowerCase() }}</p>
            <AppButton type="submit" :loading="saving">Сохранить изменения</AppButton>
          </form>
        </section>

        <section class="wf-profile__panel" aria-labelledby="profile-prefs-title">
          <h2 id="profile-prefs-title" class="wf-profile__panel-title">Настройки интерфейса</h2>
          <AppField v-model="displayName" label="Отображаемое имя" name="displayName" autocomplete="name" />
          <div class="wf-profile__field">
            <span class="wf-profile__label">Плотность списка</span>
            <AppSelect v-model="densityModel" :options="densityOptions" aria-label="Плотность списка" />
          </div>
          <label class="wf-profile__checkbox">
            <input type="checkbox" :checked="ui.showCategory" @change="ui.toggleShowCategory()" />
            Показывать категорию в списке заявок
          </label>
          <label class="wf-profile__checkbox">
            <input type="checkbox" :checked="ui.confirmUndo" @change="ui.setConfirmUndo(($event.target as HTMLInputElement).checked)" />
            Показывать Undo после изменений
          </label>
        </section>
      </div>

      <AppButton variant="secondary" @click="onLogout">Выйти из аккаунта</AppButton>
    </div>
  </div>
</template>

<style scoped>
.wf-profile__inner {
  display: flex;
  flex-direction: column;
  gap: var(--octagon-spacing-lg);
  width: 100%;
  max-width: var(--octagon-content-max);
  margin: 0 auto;
  padding: var(--octagon-spacing-xl) var(--octagon-spacing-2xl) 48px;
}

.wf-profile__title {
  font-size: 28px;
  font-weight: 700;
  line-height: 36px;
}

.wf-profile__subtitle {
  margin-top: 4px;
  font-size: 13px;
  color: var(--octagon-color-text-secondary);
}

.wf-profile__grid {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
  gap: var(--octagon-spacing-lg);
  align-items: start;
}

.wf-profile__panel {
  display: flex;
  flex-direction: column;
  gap: var(--octagon-spacing-lg);
  padding: var(--octagon-spacing-lg);
  background: var(--octagon-color-bg-surface);
  border: 1px solid var(--octagon-color-border-default);
  border-radius: var(--octagon-radius-md);
}

.wf-profile__panel-title {
  font-size: 14px;
  font-weight: 600;
  line-height: 20px;
}

.wf-profile__field {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.wf-profile__label {
  font-size: 12px;
  font-weight: 600;
}

.wf-profile__checkbox {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 12px;
  color: var(--octagon-color-text-primary);
  cursor: pointer;
}

.wf-profile__checkbox input {
  width: 16px;
  height: 16px;
  accent-color: var(--octagon-color-text-accent);
}

.wf-profile__form {
  display: flex;
  flex-direction: column;
  gap: var(--octagon-spacing-md);
}

.wf-profile__form :deep(.wf-button) {
  align-self: flex-start;
}

.wf-profile__role {
  font-size: 12px;
  color: var(--octagon-color-text-secondary);
}

@media (max-width: 900px) {
  .wf-profile__grid {
    grid-template-columns: minmax(0, 1fr);
  }
}

@media (max-width: 767px) {
  .wf-profile__inner {
    padding: var(--octagon-spacing-lg) var(--octagon-spacing-lg) 40px;
  }

  .wf-profile__title {
    font-size: 24px;
    line-height: 32px;
  }
}
</style>






