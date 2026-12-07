import type { ToastPayload } from '~/types/request'

interface ToastItem extends ToastPayload {
  id: number
}

const toasts = ref<ToastItem[]>([])
let nextId = 0

function dismiss(id: number): void {
  toasts.value = toasts.value.filter((toast) => toast.id !== id)
}

export function useToast() {
  function show(payload: ToastPayload | string): void {
    const item: ToastItem = {
      id: ++nextId,
      message: typeof payload === 'string' ? payload : payload.message,
      tone: typeof payload === 'string' ? 'info' : payload.tone ?? 'info',
      action: typeof payload === 'string' ? undefined : payload.action
    }
    toasts.value = [...toasts.value, item]
    if (import.meta.client) {
      window.setTimeout(() => dismiss(item.id), item.action ? 7000 : 4000)
    }
  }

  async function runAction(toast: ToastItem): Promise<void> {
    if (!toast.action) return
    dismiss(toast.id)
    await toast.action.run()
  }

  return { toasts, show, dismiss, runAction }
}
