<script setup lang="ts">
defineProps<{ title: string; description: string; retryLabel?: string }>()
const emit = defineEmits<{ retry: [] }>()
</script>

<template>
  <div class="wf-error" role="alert">
    <span class="wf-error__icon">
      <AppIcon name="alert" :size="24" />
    </span>
    <div class="wf-error__body">
      <h3 class="wf-error__title">{{ title }}</h3>
      <p class="wf-error__description">{{ description }}</p>
    </div>
    <AppButton variant="secondary" size="sm" @click="emit('retry')">
      {{ retryLabel ?? 'Повторить' }}
    </AppButton>
  </div>
</template>

<style scoped>
.wf-error {
  display: flex;
  align-items: center;
  gap: var(--octagon-spacing-lg);
  padding: var(--octagon-spacing-xl);
  background: rgba(73, 41, 64, 0.45);
  border: 1px solid var(--octagon-status-escalated-bg);
  border-left: 3px solid var(--octagon-status-escalated-fg);
  border-radius: var(--octagon-radius-md);
}

.wf-error__icon {
  flex: 0 0 auto;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 44px;
  height: 44px;
  border-radius: var(--octagon-radius-full);
  background: var(--octagon-status-escalated-bg);
  color: var(--octagon-status-escalated-fg);
}

.wf-error__body {
  flex: 1;
  min-width: 0;
}

.wf-error__title {
  font-size: 14px;
  font-weight: 600;
  line-height: 20px;
  color: var(--octagon-color-text-primary);
}

.wf-error__description {
  margin-top: 2px;
  font-size: 13px;
  line-height: 20px;
  color: var(--octagon-color-text-secondary);
}

@media (max-width: 767px) {
  .wf-error {
    flex-direction: column;
    align-items: flex-start;
  }
}
</style>
