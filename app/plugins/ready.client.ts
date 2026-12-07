/**
 * Сигнал готовности клиента: E2E ждут html[data-hydrated],
 * чтобы не кликать по ещё не гидрированному SSR-разу.
 */
export default defineNuxtPlugin((nuxtApp) => {
  nuxtApp.hook('app:mounted', () => {
    document.documentElement.dataset.hydrated = 'true'
  })
})
