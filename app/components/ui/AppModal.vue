<script setup lang="ts">
withDefaults(
  defineProps<{
    title: string
    description?: string
    labelledBy?: string
  }>(),
  { labelledBy: undefined }
)

const open = defineModel<boolean>('open', { required: true })

const panelRef = ref<HTMLElement | null>(null)
const closeButtonRef = ref<HTMLButtonElement | null>(null)
const titleId = useId()

const { close, onKeydown } = useDialog(open, { initialFocus: closeButtonRef })

const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]), textarea:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])'

function trapFocus(event: KeyboardEvent): void {
  if (event.key !== 'Tab' || !panelRef.value) return
  const focusable = Array.from(panelRef.value.querySelectorAll<HTMLElement>(FOCUSABLE)).filter(
    (element) => element.offsetParent !== null
  )
  if (focusable.length === 0) return
  const first = focusable[0]!
  const last = focusable[focusable.length - 1]!
  if (event.shiftKey && document.activeElement === first) {
    event.preventDefault()
    last.focus()
  } else if (!event.shiftKey && document.activeElement === last) {
    event.preventDefault()
    first.focus()
  }
}

function onBackdropClick(): void {
  close()
}
</script>

<template>
  <Teleport to="body">
    <Transition name="wf-modal">
      <div v-if="open" class="wf-modal" @keydown="trapFocus">
        <div class="wf-modal__backdrop" @click="onBackdropClick" />
        <div
          ref="panelRef"
          class="wf-modal__panel"
          role="dialog"
          aria-modal="true"
          :aria-labelledby="labelledBy ?? titleId"
          tabindex="-1"
          @keydown="onKeydown"
        >
          <div class="wf-modal__header">
            <div>
              <h2 :id="labelledBy ?? titleId" class="wf-modal__title">{{ title }}</h2>
              <p v-if="description" class="wf-modal__description">{{ description }}</p>
            </div>
            <button ref="closeButtonRef" type="button" class="wf-modal__close" aria-label="Закрыть окно" @click="close">
              <AppIcon name="x" :size="18" />
            </button>
          </div>
          <div class="wf-modal__body">
            <slot />
          </div>
          <div v-if="$slots.footer" class="wf-modal__footer">
            <slot name="footer" />
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
.wf-modal {
  position: fixed;
  inset: 0;
  z-index: 120;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: var(--octagon-spacing-xl);
}

.wf-modal__backdrop {
  position: absolute;
  inset: 0;
  background: rgba(10, 8, 28, 0.72);
  backdrop-filter: blur(3px);
}

.wf-modal__panel {
  position: relative;
  width: min(480px, 100%);
  max-height: min(86vh, 720px);
  overflow-y: auto;
  background: var(--octagon-color-bg-surface);
  border: 1px solid var(--octagon-color-border-strong);
  border-radius: var(--octagon-radius-lg);
  box-shadow: 0 28px 64px rgba(5, 3, 20, 0.65);
}

.wf-modal__header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: var(--octagon-spacing-lg);
  padding: var(--octagon-spacing-xl);
  border-bottom: 1px solid var(--octagon-color-border-subtle);
}

.wf-modal__title {
  font-size: 18px;
  font-weight: 600;
  line-height: 26px;
}

.wf-modal__description {
  margin-top: 4px;
  font-size: 13px;
  line-height: 20px;
  color: var(--octagon-color-text-secondary);
}

.wf-modal__close {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 36px;
  height: 36px;
  flex: 0 0 auto;
  background: transparent;
  border: 1px solid var(--octagon-color-border-default);
  border-radius: var(--octagon-radius-md);
  color: var(--octagon-color-text-secondary);
  cursor: pointer;
  transition: background-color 0.15s ease, color 0.15s ease;
}

.wf-modal__close:hover {
  background: var(--octagon-color-bg-subtle);
  color: var(--octagon-color-text-primary);
}

.wf-modal__body {
  padding: var(--octagon-spacing-xl);
}

.wf-modal__footer {
  display: flex;
  justify-content: flex-end;
  gap: var(--octagon-spacing-sm);
  padding: var(--octagon-spacing-lg) var(--octagon-spacing-xl);
  border-top: 1px solid var(--octagon-color-border-subtle);
}

.wf-modal-enter-active,
.wf-modal-leave-active {
  transition: opacity 0.18s ease;
}

.wf-modal-enter-active .wf-modal__panel,
.wf-modal-leave-active .wf-modal__panel {
  transition: transform 0.18s ease;
}

.wf-modal-enter-from,
.wf-modal-leave-to {
  opacity: 0;
}

.wf-modal-enter-from .wf-modal__panel,
.wf-modal-leave-to .wf-modal__panel {
  transform: translateY(12px) scale(0.98);
}

@media (max-width: 767px) {
  .wf-modal {
    align-items: flex-end;
    padding: 0;
  }

  .wf-modal__panel {
    width: 100%;
    max-height: 92vh;
    border-radius: var(--octagon-radius-lg) var(--octagon-radius-lg) 0 0;
  }
}
</style>

