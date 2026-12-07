<script setup lang="ts">
withDefaults(defineProps<{ initials: string; color?: string; size?: number }>(), {
  color: 'var(--octagon-color-text-accent)',
  size: 32
})
</script>

<template>
  <span
    class="wf-avatar"
    :style="{ width: `${size}px`, height: `${size}px`, color }"
    aria-hidden="true"
  >
    {{ initials }}
  </span>
</template>

<style scoped>
.wf-avatar {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex: 0 0 auto;
  border-radius: var(--octagon-radius-full);
  background: var(--octagon-color-bg-accent-soft);
  font-size: 12px;
  font-weight: 600;
  line-height: 16px;
  letter-spacing: 0.02em;
}
</style>
