import { useUiPreferencesStore } from '~/stores/ui'

export default defineNuxtPlugin(() => {
  const ui = useUiPreferencesStore()
  ui.restore()
})
