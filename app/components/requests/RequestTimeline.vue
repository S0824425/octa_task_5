<script setup lang="ts">
import type { RequestStatus, TimelineEntry } from '~/types/request'

defineProps<{ entries: TimelineEntry[] }>()

const TONE: Record<RequestStatus | 'created' | 'comment', string> = {
  created: 'var(--octagon-color-text-accent)',
  new: 'var(--octagon-status-new-fg)',
  assigned: 'var(--octagon-status-assigned-fg)',
  'in-progress': 'var(--octagon-status-in-progress-fg)',
  waiting: 'var(--octagon-status-waiting-fg)',
  escalated: 'var(--octagon-status-escalated-fg)',
  resolved: 'var(--octagon-status-resolved-fg)',
  closed: 'var(--octagon-status-closed-fg)',
  comment: 'var(--octagon-status-new-fg)'
}

const STATUS_BY_TITLE: Array<[string, RequestStatus]> = [
  ['в работе', 'in-progress'],
  ['ожидание', 'waiting'],
  ['эскалирована', 'escalated'],
  ['решена', 'resolved'],
  ['закрыта', 'closed'],
  ['назначена', 'assigned'],
  ['новая', 'new']
]

function toneOf(entry: TimelineEntry): string {
  if (entry.type === 'created') return TONE.created
  if (entry.type === 'assigned') return TONE.assigned
  if (entry.type === 'escalated') return TONE.escalated
  if (entry.type === 'resolved') return TONE.resolved
  if (entry.type === 'comment') return TONE.comment
  const title = entry.title.toLowerCase()
  const match = STATUS_BY_TITLE.find(([needle]) => title.includes(needle))
  return match ? TONE[match[1]] : TONE.new
}
</script>

<template>
  <ol class="wf-timeline">
    <li v-for="entry in entries" :key="entry.id" class="wf-timeline__item">
      <span class="wf-timeline__marker" :style="{ borderColor: toneOf(entry) }">
        <span class="wf-timeline__dot" :style="{ background: toneOf(entry) }" />
      </span>
      <div class="wf-timeline__content">
        <div class="wf-timeline__head">
          <p class="wf-timeline__title">{{ entry.title }}</p>
          <time class="wf-timeline__time" :datetime="entry.createdAt">{{ formatDateTime(entry.createdAt) }}</time>
        </div>
        <p v-if="entry.description" class="wf-timeline__description">{{ entry.description }}</p>
        <p class="wf-timeline__author">{{ entry.author }}</p>
      </div>
    </li>
  </ol>
</template>

<style scoped>
.wf-timeline {
  display: flex;
  flex-direction: column;
}

.wf-timeline__item {
  position: relative;
  display: flex;
  gap: var(--octagon-spacing-md);
  padding-bottom: var(--octagon-spacing-lg);
}

.wf-timeline__item:last-child {
  padding-bottom: 0;
}

.wf-timeline__item:not(:last-child)::before {
  content: '';
  position: absolute;
  left: 8px;
  top: 22px;
  bottom: 0;
  width: 1px;
  background: var(--octagon-color-border-default);
}

.wf-timeline__marker {
  position: relative;
  z-index: 1;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex: 0 0 auto;
  width: 17px;
  height: 17px;
  margin-top: 1px;
  border-radius: var(--octagon-radius-full);
  border: 1px solid;
  background: var(--octagon-color-bg-surface);
}

.wf-timeline__dot {
  width: 7px;
  height: 7px;
  border-radius: var(--octagon-radius-full);
}

.wf-timeline__content {
  min-width: 0;
  flex: 1;
}

.wf-timeline__head {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: var(--octagon-spacing-sm);
}

.wf-timeline__title {
  font-size: 13px;
  font-weight: 600;
  line-height: 20px;
  color: var(--octagon-color-text-primary);
}

.wf-timeline__time {
  flex: 0 0 auto;
  font-size: 11px;
  color: var(--octagon-color-text-secondary);
  white-space: nowrap;
}

.wf-timeline__description {
  margin-top: 2px;
  font-size: 12px;
  line-height: 18px;
  color: var(--octagon-color-text-secondary);
}

.wf-timeline__author {
  margin-top: 4px;
  font-size: 11px;
  color: var(--octagon-color-text-muted);
}

@media (max-width: 767px) {
  .wf-timeline__head {
    flex-direction: column;
    gap: 0;
  }
}
</style>
