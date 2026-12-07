<script setup lang="ts">
defineProps<{ label: string; value: number; hint: string; accent: string }>()
</script>

<template>
  <div class="wf-stat">
    <span class="wf-stat__label">
      <span class="wf-stat__dot" :style="{ background: accent }" aria-hidden="true" />
      {{ label }}
    </span>
    <span class="wf-stat__value">{{ value }}</span>
    <span class="wf-stat__hint">{{ hint }}</span>
  </div>
</template>

<style scoped>
.wf-stat {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: var(--octagon-spacing-sm);
  padding: var(--octagon-spacing-lg) var(--octagon-spacing-xl);
  background: var(--octagon-color-bg-surface);
  border: 1px solid var(--octagon-color-border-default);
  border-radius: var(--octagon-radius-md);
}

.wf-stat__label {
  display: flex;
  align-items: center;
  gap: var(--octagon-spacing-sm);
  font-size: 12px;
  font-weight: 600;
  color: var(--octagon-color-text-secondary);
}

.wf-stat__dot {
  width: 6px;
  height: 6px;
  border-radius: var(--octagon-radius-full);
}

.wf-stat__value {
  font-size: 32px;
  font-weight: 700;
  line-height: 40px;
  color: var(--octagon-color-text-primary);
}

.wf-stat__hint {
  font-size: 11px;
  line-height: 16px;
  color: var(--octagon-color-text-secondary);
}
</style>
