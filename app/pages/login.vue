<script setup lang="ts">
definePageMeta({ layout: 'public' })

useHead({ title: 'Вход — WorkFlow' })

const { login, isAuthenticated } = useAuth()
const route = useRoute()

const email = ref('')
const password = ref('')
const errors = ref<{ email?: string; password?: string }>({})
const submitting = ref(false)
const formRef = ref<HTMLFormElement | null>(null)
const formError = ref('')

useSeoMeta({ title: 'Вход — WorkFlow', description: 'Вход в WorkFlow' })

function validate(): boolean {
  const next: typeof errors.value = {}
  const value = email.value.trim()
  if (!value) {
    next.email = 'Введите электронную почту'
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value)) {
    next.email = 'Проверьте формат почты'
  }
  if (!password.value) next.password = 'Введите пароль'
  errors.value = next
  if (Object.keys(next).length > 0) {
    nextTick(() => formRef.value?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus())
    return false
  }
  return true
}

async function submit(): Promise<void> {
  if (!validate()) return
  submitting.value = true
  formError.value = ''
  const result = await login(email.value.trim(), password.value)
  submitting.value = false
  if (!result.ok) {
    formError.value = result.message ?? 'Не удалось войти. Проверьте данные.'
    nextTick(() => formRef.value?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus())
    return
  }
  const redirect = typeof route.query.redirect === 'string' ? route.query.redirect : '/dashboard'
  await navigateTo(redirect.startsWith('/') ? redirect : '/dashboard')
}

onMounted(() => {
  if (isAuthenticated.value) navigateTo('/dashboard')
})
</script>

<template>
  <div class="wf-login">
    <div class="wf-login__card">
      <h1 class="wf-login__title">С возвращением</h1>
      <p class="wf-login__subtitle">Войдите для работы с заявками</p>

      <p v-if="formError" class="wf-login__error" role="alert">{{ formError }}</p>

      <form ref="formRef" class="wf-login__form" novalidate @submit.prevent="submit">
        <AppField
          v-model="email"
          label="Электронная почта"
          type="email"
          name="email"
          placeholder="name@company.ru"
          autocomplete="username"
          :error="errors.email"
          required
        />
        <AppField
          v-model="password"
          label="Пароль"
          type="password"
          name="password"
          placeholder="Введите пароль"
          autocomplete="current-password"
          :error="errors.password"
          required
        />
        <AppButton type="submit" :loading="submitting">Войти</AppButton>
      </form>

      <p class="wf-login__register">
        Нет аккаунта?
        <NuxtLink to="/login">Зарегистрироваться</NuxtLink>
      </p>
    </div>
  </div>
</template>

<style scoped>
.wf-login {
  display: flex;
  justify-content: center;
  width: 100%;
  padding: 64px var(--octagon-spacing-lg) 96px;
}

.wf-login__card {
  width: min(440px, 100%);
  padding: 25px;
  background: var(--octagon-color-bg-surface);
  border: 1px solid var(--octagon-color-border-default);
  border-radius: var(--octagon-radius-md);
}

.wf-login__title {
  font-size: 28px;
  font-weight: 700;
  line-height: 36px;
}

.wf-login__subtitle {
  margin-top: 4px;
  font-size: 13px;
  color: var(--octagon-color-text-secondary);
}

.wf-login__error {
  margin-top: var(--octagon-spacing-md);
  padding: 10px 12px;
  border-radius: var(--octagon-radius-md);
  background: rgba(73, 41, 64, 0.6);
  border: 1px solid var(--octagon-status-escalated-bg);
  color: var(--octagon-status-escalated-fg);
  font-size: 12px;
  line-height: 18px;
}

.wf-login__form {
  display: flex;
  flex-direction: column;
  gap: var(--octagon-spacing-md);
  margin-top: 20px;
}

.wf-login__form :deep(.wf-button) {
  align-self: flex-start;
}

.wf-login__register {
  margin-top: var(--octagon-spacing-lg);
  font-size: 12px;
  color: var(--octagon-color-text-secondary);
}

.wf-login__register a {
  margin-left: 4px;
  color: var(--octagon-color-text-accent);
}

.wf-login__register a:hover {
  text-decoration: underline;
  text-underline-offset: 3px;
}

@media (max-width: 767px) {
  .wf-login {
    padding: 32px var(--octagon-spacing-lg) 56px;
  }

  .wf-login__title {
    font-size: 24px;
    line-height: 32px;
  }

  .wf-login__form :deep(.wf-button) {
    width: 100%;
  }
}
</style>

