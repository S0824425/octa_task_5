<script setup lang="ts">
import type { RequestSummary } from '~/types/request'

defineProps<{ request: RequestSummary; index: number }>()
</script>

<template>
  <NuxtLink :to="`/requests/${request.id}`" class="wf-row" :class="`wf-row--${index % 2 === 0 ? 'even' : 'odd'}`">
    <span class="wf-row__number">{{ request.number }}</span>
    <span class="wf-row__main">
      <span class="wf-row__title">{{ request.title }}</span>
      <span class="wf-row__category">{{ request.category?.name ?? '—' }}</span>
    </span>
    <span class="wf-row__customer">{{ request.customer?.company ?? '—' }}</span>
    <span class="wf-row__assignee">{{ request.assignee?.name ?? 'Не назначен' }}</span>
    <span class="wf-row__status">
      <AppBadge kind="status" :status="request.status" />
    </span>
    <span class="wf-row__priority">
      <AppBadge kind="priority" :priority="request.priority" />
    </span>
    <span class="wf-row__date">{{ relativeFromNow(request.updatedAt) }}</span>
  </NuxtLink>
</template>

<style scoped>
.wf-row {
  display: grid;
  grid-template-columns: 74px minmax(220px, 1fr) 150px 130px 140px 126px 92px;
  align-items: center;
  gap: var(--octagon-spacing-sm);
  min-height: 64px;
  padding: 0 var(--octagon-spacing-lg);
  border-bottom: 1px solid var(--octagon-color-border-subtle);
  color: var(--octagon-color-text-primary);
  transition: background-color 0.12s ease;
}

.wf-row--odd {
  background: rgba(35, 32, 77, 0.35);
}

.wf-row:hover {
  background: var(--octagon-color-bg-subtle);
}

.wf-row:focus-visible {
  outline: none;
  box-shadow: inset 0 0 0 2px var(--octagon-color-text-accent);
}

.wf-row__number {
  font-size: 12px;
  font-weight: 600;
  color: var(--octagon-color-text-secondary);
}

.wf-row__main {
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
}

.wf-row__title {
  font-size: 14px;
  font-weight: 500;
  line-height: 20px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.wf-row__category {
  font-size: 11px;
  line-height: 16px;
  color: var(--octagon-color-text-secondary);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.wf-row__customer,
.wf-row__assignee {
  font-size: 12px;
  color: var(--octagon-color-text-primary);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.wf-row__assignee {
  color: var(--octagon-color-text-secondary);
}

.wf-row__date {
  font-size: 12px;
  color: var(--octagon-color-text-secondary);
  text-align: right;
}

@media (max-width: 1279px) {
  .wf-row {
    grid-template-columns: 64px minmax(180px, 1fr) 130px 120px 128px 112px;
  }

  .wf-row__assignee,
  .wf-row__date {
    display: none;
  }
}

@media (max-width: 900px) {
  .wf-row {
    grid-template-columns: 60px minmax(140px, 1fr) 118px;
    row-gap: 6px;
    padding: var(--octagon-spacing-md) var(--octagon-spacing-md);
  }

  .wf-row__customer,
  .wf-row__priority {
    display: none;
  }
}
</style>
