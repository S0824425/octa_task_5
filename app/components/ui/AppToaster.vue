<script setup lang="ts">
const { toasts, dismiss, runAction } = useToast()
const pendingAction = ref<number | null>(null)

async function onClick(toast: { id: number }) {
  pendingAction.value = toast.id
  try {
    await runAction(toast as never)
  } finally {
    pendingAction.value = null
  }
}
</script>

<template>
  <div class="wf-toasts" role="region" aria-live="polite" aria-label="Уведомления">
    <TransitionGroup name="wf-toast">
      <div
        v-for="toast in toasts"
        :key="toast.id"
        class="wf-toast"
        :class="`wf-toast--${toast.tone ?? 'info'}`"
      >
        <AppIcon :name="toast.tone === 'error' ? 'alert' : 'check'" :size="16" />
        <span class="wf-toast__message">{{ toast.message }}</span>
        <button
          v-if="toast.action"
          type="button"
          class="wf-toast__action"
          :disabled="pendingAction === toast.id"
          @click="onClick(toast)"
        >
          {{ toast.action.label }}
        </button>
        <button type="button" class="wf-toast__close" aria-label="Скрыть уведомление" @click="dismiss(toast.id)">
          <AppIcon name="x" :size="14" />
        </button>
      </div>
    </TransitionGroup>
  </div>
</template>

<style scoped>
.wf-toasts {
  position: fixed;
  right: var(--octagon-spacing-xl);
  bottom: var(--octagon-spacing-xl);
  z-index: 150;
  display: flex;
  flex-direction: column;
  gap: var(--octagon-spacing-sm);
  pointer-events: none;
}

.wf-toast {
  display: flex;
  align-items: center;
  gap: 10px;
  min-width: 260px;
  max-width: 420px;
  padding: 12px 14px;
  background: var(--octagon-color-bg-surface);
  border: 1px solid var(--octagon-color-border-strong);
  border-left: 3px solid var(--octagon-color-text-accent);
  border-radius: var(--octagon-radius-md);
  box-shadow: 0 14px 32px rgba(5, 3, 20, 0.5);
  color: var(--octagon-color-text-primary);
  font-size: 13px;
  pointer-events: auto;
}

.wf-toast--success {
  border-left-color: var(--octagon-status-resolved-fg);
}

.wf-toast--error {
  border-left-color: var(--octagon-status-escalated-fg);
}

.wf-toast__message {
  flex: 1;
}

.wf-toast__action {
  flex: 0 0 auto;
  height: 28px;
  padding: 0 10px;
  background: var(--octagon-color-bg-subtle);
  border: 1px solid var(--octagon-color-border-strong);
  border-radius: var(--octagon-radius-md);
  color: var(--octagon-color-text-accent);
  font-size: 12px;
  font-weight: 600;
  cursor: pointer;
}

.wf-toast__action:hover:not(:disabled) {
  border-color: var(--octagon-color-text-accent);
}

.wf-toast__action:disabled {
  opacity: 0.6;
  cursor: progress;
}

.wf-toast__close {
  display: inline-flex;
  background: transparent;
  border: 0;
  padding: 2px;
  color: var(--octagon-color-text-secondary);
  cursor: pointer;
}

.wf-toast__close:hover {
  color: var(--octagon-color-text-primary);
}

.wf-toast-enter-active,
.wf-toast-leave-active {
  transition: opacity 0.18s ease, transform 0.18s ease;
}

.wf-toast-enter-from,
.wf-toast-leave-to {
  opacity: 0;
  transform: translateY(8px);
}

@media (max-width: 767px) {
  .wf-toasts {
    left: var(--octagon-spacing-lg);
    right: var(--octagon-spacing-lg);
    bottom: var(--octagon-spacing-lg);
  }

  .wf-toast {
    width: 100%;
    max-width: none;
  }
}
</style>
