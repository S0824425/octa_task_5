/**
 * Клиент API с централизованной обработкой ошибок:
 * 401 — сессия истекла: чистим состояние и уводим на логин.
 */
export default defineNuxtPlugin(() => {
  const session = useState('auth:session')

  const api = $fetch.create({
    onResponseError({ response, request }) {
      if (response.status !== 401) return
      // Сам логин не должен вызывать редирект-цикл.
      if (String(request).includes('/api/auth/login')) return

      session.value = null
      if (import.meta.client) {
        const path = window.location.pathname + window.location.search
        if (!path.startsWith('/login')) {
          window.location.assign(`/login?redirect=${encodeURIComponent(path)}`)
        }
      }
    }
  })

  return {
    provide: { api }
  }
})

