<script setup lang="ts">
withDefaults(
  defineProps<{
    title: string
    description?: string
    actionLabel?: string
    icon?: 'inbox' | 'search' | 'alert'
  }>(),
  { icon: 'inbox' }
)

const emit = defineEmits<{ action: [] }>()
</script>

<template>
  <div class="wf-state" role="status">
    <span class="wf-state__icon">
      <AppIcon :name="icon" :size="26" />
    </span>
    <h3 class="wf-state__title">{{ title }}</h3>
    <p v-if="description" class="wf-state__description">{{ description }}</p>
    <slot />
    <AppButton v-if="actionLabel" variant="secondary" size="sm" @click="emit('action')">
      {{ actionLabel }}
    </AppButton>
  </div>
</template>

<style scoped>
.wf-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--octagon-spacing-md);
  padding: 56px var(--octagon-spacing-xl);
  text-align: center;
}

.wf-state__icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 56px;
  height: 56px;
  border-radius: var(--octagon-radius-full);
  background: var(--octagon-color-bg-subtle);
  border: 1px solid var(--octagon-color-border-default);
  color: var(--octagon-color-text-accent);
}

.wf-state__title {
  font-size: 16px;
  font-weight: 600;
  line-height: 24px;
}

.wf-state__description {
  max-width: 420px;
  color: var(--octagon-color-text-secondary);
  font-size: 13px;
  line-height: 20px;
}
</style>
