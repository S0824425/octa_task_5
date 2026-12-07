import { defineStore } from 'pinia'

const STORAGE_KEY = 'workflow:ui-preferences'

export interface UiPreferences {
  density: 'comfortable' | 'compact'
  showCategory: boolean
  confirmUndo: boolean
}

const DEFAULTS: UiPreferences = {
  density: 'comfortable',
  showCategory: true,
  confirmUndo: true
}

function readPreferences(): UiPreferences {
  if (!import.meta.client) return { ...DEFAULTS }
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return { ...DEFAULTS }
    const parsed = JSON.parse(raw) as Partial<UiPreferences>
    return {
      density: parsed.density === 'compact' ? 'compact' : 'comfortable',
      showCategory: parsed.showCategory !== false,
      confirmUndo: parsed.confirmUndo !== false
    }
  } catch {
    return { ...DEFAULTS }
  }
}

export const useUiPreferencesStore = defineStore('ui-preferences', {
  state: (): UiPreferences => ({ ...DEFAULTS }),
  actions: {
    /** Вызывается из плагина на клиенте: восстановление настроек после перезагрузки. */
    restore(): void {
      Object.assign(this, readPreferences())
    },
    persist(): void {
      if (!import.meta.client) return
      window.localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ density: this.density, showCategory: this.showCategory, confirmUndo: this.confirmUndo })
      )
    },
    setDensity(value: UiPreferences['density']): void {
      this.density = value
      this.persist()
    },
    toggleShowCategory(): void {
      this.showCategory = !this.showCategory
      this.persist()
    },
    setConfirmUndo(value: boolean): void {
      this.confirmUndo = value
      this.persist()
    }
  }
})
