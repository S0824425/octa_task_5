<script setup lang="ts">
type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger'
type ButtonSize = 'sm' | 'md'

withDefaults(
  defineProps<{
    variant?: ButtonVariant
    size?: ButtonSize
    type?: 'button' | 'submit' | 'reset'
    disabled?: boolean
    loading?: boolean
    block?: boolean
  }>(),
  {
    variant: 'primary',
    size: 'md',
    type: 'button',
    disabled: false,
    loading: false,
    block: false
  }
)
</script>

<template>
  <button
    :type="type"
    :disabled="disabled || loading"
    :aria-busy="loading || undefined"
    class="wf-button"
    :class="[`wf-button--${variant}`, `wf-button--${size}`, { 'wf-button--block': block }]"
  >
    <span v-if="loading" class="wf-button__spinner" aria-hidden="true" />
    <slot name="icon" />
    <span v-if="!loading" class="wf-button__label"><slot /></span>
    <span v-else class="wf-button__label">Подождите…</span>
  </button>
</template>

<style scoped>
.wf-button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: var(--octagon-spacing-sm);
  border: 1px solid transparent;
  border-radius: var(--octagon-radius-md);
  font-family: var(--octagon-font);
  font-weight: 500;
  cursor: pointer;
  white-space: nowrap;
  transition: background-color 0.15s ease, border-color 0.15s ease, transform 0.15s ease, opacity 0.15s ease;
}

.wf-button--md {
  height: 40px;
  padding: 0 var(--octagon-spacing-lg);
  font-size: 14px;
}

.wf-button--sm {
  height: 32px;
  padding: 0 var(--octagon-spacing-md);
  font-size: 12px;
}

.wf-button--block {
  width: 100%;
}

.wf-button--primary {
  background-image: var(--octagon-gradient-action);
  color: var(--octagon-color-text-inverse);
}

.wf-button--primary:hover:not(:disabled) {
  background-image: var(--octagon-gradient-action-hover);
}

.wf-button--secondary {
  background: var(--octagon-color-bg-surface);
  border-color: var(--octagon-color-border-strong);
  color: var(--octagon-color-text-primary);
}

.wf-button--secondary:hover:not(:disabled) {
  background: var(--octagon-color-bg-subtle);
  border-color: var(--octagon-color-text-accent);
}

.wf-button--ghost {
  background: transparent;
  color: var(--octagon-color-text-primary);
}

.wf-button--ghost:hover:not(:disabled) {
  background: var(--octagon-color-bg-subtle);
}

.wf-button--danger {
  background: var(--octagon-status-escalated-bg);
  border-color: var(--octagon-status-escalated-fg);
  color: var(--octagon-status-escalated-fg);
}

.wf-button--danger:hover:not(:disabled) {
  background: #5a2f4c;
}

.wf-button:active:not(:disabled) {
  transform: translateY(1px);
}

.wf-button:disabled {
  background: var(--octagon-color-bg-subtle);
  background-image: none;
  border-color: transparent;
  color: var(--octagon-color-text-disabled);
  cursor: not-allowed;
  transform: none;
}

.wf-button:focus-visible {
  outline: none;
  box-shadow: 0 0 0 2px var(--octagon-color-bg-page), 0 0 0 4px var(--octagon-color-text-accent);
}

.wf-button__spinner {
  width: 14px;
  height: 14px;
  border: 2px solid rgba(255, 255, 255, 0.35);
  border-top-color: #fff;
  border-radius: var(--octagon-radius-full);
  animation: wf-spin 0.7s linear infinite;
}

@keyframes wf-spin {
  to {
    transform: rotate(360deg);
  }
}
</style>
