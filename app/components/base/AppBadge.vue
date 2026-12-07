<script setup lang="ts">
import type { RequestPriority, RequestStatus } from '~/types/request'
import { PRIORITY_META, STATUS_META } from '~/utils/requestMeta'

const props = defineProps<{
  kind?: 'status' | 'priority'
  status?: RequestStatus
  priority?: RequestPriority
}>()

const statusMeta = computed(() => (props.status ? STATUS_META[props.status] : null))
const priorityMeta = computed(() => (props.priority ? PRIORITY_META[props.priority] : null))

const priorityIcon = computed(() => {
  if (!props.priority) return 'menu'
  if (props.priority === 'critical') return 'alert'
  if (props.priority === 'normal') return 'menu'
  if (props.priority === 'low') return 'chevron'
  return 'chevron-up'
})
</script>

<template>
  <span v-if="kind === 'status' && statusMeta" class="wf-badge" :style="{ color: statusMeta.fg, background: statusMeta.bg }">
    <span class="wf-badge__dot" aria-hidden="true" />
    {{ statusMeta.label }}
  </span>
  <span v-else-if="kind === 'priority' && priorityMeta" class="wf-badge wf-badge--plain" :style="{ color: priorityMeta.color }">
    <AppIcon :name="priorityIcon" :size="13" />
    {{ priorityMeta.label }}
  </span>
  <span v-else-if="$slots.default" class="wf-badge wf-badge--plain">
    <slot />
  </span>
</template>

<style scoped>
.wf-badge {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  border-radius: var(--octagon-radius-full);
  padding: 4px 10px;
  font-size: 12px;
  font-weight: 600;
  line-height: 16px;
  white-space: nowrap;
}

.wf-badge--plain {
  background: transparent;
  padding: 0;
}

.wf-badge__dot {
  width: 6px;
  height: 6px;
  border-radius: var(--octagon-radius-full);
  background: currentColor;
}
</style>

