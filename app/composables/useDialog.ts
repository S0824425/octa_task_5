import type { Ref } from 'vue'

interface DialogOptions {
  onClose?: () => void
  initialFocus?: Ref<HTMLElement | null>
}

export function useDialog(open: Ref<boolean>, options: DialogOptions = {}) {
  let previouslyFocused: HTMLElement | null = null

  function close(): void {
    open.value = false
    options.onClose?.()
    if (previouslyFocused) {
      previouslyFocused.focus()
      previouslyFocused = null
    }
  }

  function onKeydown(event: KeyboardEvent): void {
    if (event.key === 'Escape') {
      event.stopPropagation()
      close()
    }
  }

  watch(open, async (isOpen) => {
    if (!import.meta.client) return
    if (isOpen) {
      previouslyFocused = document.activeElement as HTMLElement | null
      await nextTick()
      options.initialFocus?.value?.focus()
      document.body.style.overflow = 'hidden'
    } else {
      document.body.style.overflow = ''
    }
  })

  onBeforeUnmount(() => {
    if (import.meta.client) document.body.style.overflow = ''
  })

  return { close, onKeydown }
}
