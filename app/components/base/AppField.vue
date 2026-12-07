<script setup lang="ts">
const model = defineModel<string>({ required: true })

const props = defineProps<{
  label: string
  placeholder?: string
  type?: 'text' | 'email' | 'password' | 'tel'
  autocomplete?: string
  hint?: string
  error?: string
  required?: boolean
  name?: string
}>()

const fieldId = useId()
const describedBy = computed(() => {
  if (props.error) return `${fieldId}-error`
  if (props.hint) return `${fieldId}-hint`
  return undefined
})
</script>

<template>
  <div class="wf-field">
    <label class="wf-field__label" :for="fieldId">
      {{ label }}
      <span v-if="required" class="wf-field__required" aria-hidden="true">*</span>
    </label>
    <input
      :id="fieldId"
      v-model="model"
      class="wf-field__input"
      :class="{ 'wf-field__input--error': error }"
      :type="type ?? 'text'"
      :name="name"
      :placeholder="placeholder"
      :autocomplete="autocomplete"
      :aria-invalid="error ? 'true' : undefined"
      :aria-describedby="describedBy"
      :required="required"
    />
    <p v-if="error" :id="`${fieldId}-error`" class="wf-field__error" role="alert">{{ error }}</p>
    <p v-else-if="hint" :id="`${fieldId}-hint`" class="wf-field__hint">{{ hint }}</p>
  </div>
</template>

<style scoped>
.wf-field {
  display: flex;
  flex-direction: column;
  gap: var(--octagon-spacing-sm);
  width: 100%;
}

.wf-field__label {
  font-size: 12px;
  font-weight: 600;
  line-height: 16px;
  color: var(--octagon-color-text-primary);
}

.wf-field__required {
  color: var(--octagon-priority-critical);
}

.wf-field__input {
  height: 44px;
  padding: 0 14px;
  background: var(--octagon-color-bg-surface);
  border: 1px solid var(--octagon-color-border-default);
  border-radius: var(--octagon-radius-md);
  color: var(--octagon-color-text-primary);
  font-size: 14px;
  transition: border-color 0.15s ease, background-color 0.15s ease;
}

.wf-field__input::placeholder {
  color: var(--octagon-color-text-secondary);
}

.wf-field__input:hover:not(:disabled) {
  border-color: var(--octagon-color-border-strong);
}

.wf-field__input:focus-visible {
  outline: none;
  border-color: var(--octagon-color-text-accent);
  box-shadow: 0 0 0 3px rgba(121, 206, 232, 0.18);
}

.wf-field__input:disabled {
  background: var(--octagon-color-bg-subtle);
  color: var(--octagon-color-text-disabled);
  cursor: not-allowed;
}

.wf-field__input--error {
  border-color: var(--octagon-status-escalated-fg);
}

.wf-field__hint {
  font-size: 12px;
  line-height: 16px;
  color: var(--octagon-color-text-secondary);
}

.wf-field__error {
  font-size: 12px;
  line-height: 16px;
  color: var(--octagon-status-escalated-fg);
}
</style>
