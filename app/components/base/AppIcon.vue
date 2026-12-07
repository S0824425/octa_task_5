<script setup lang="ts">
export type IconName =
  | 'dashboard'
  | 'requests'
  | 'user'
  | 'bell'
  | 'menu'
  | 'users'
  | 'tag'
  | 'clock'
  | 'chart'
  | 'inbox'
  | 'alert'
  | 'search'
  | 'x'
  | 'check'
  | 'chevron'
  | 'chevron-up'
  | 'arrow-left'
  | 'plus'
  | 'external'
  | 'shield'
  | 'filter'
  | 'refresh'

const props = withDefaults(defineProps<{ name: IconName; size?: number }>(), {
  size: 20
})

const ICON_MAP: Record<IconName, string> = {
  dashboard: 'hi-view-grid',
  requests: 'hi-document-text',
  user: 'hi-user',
  bell: 'hi-bell',
  menu: 'hi-menu-alt-4',
  users: 'hi-users',
  tag: 'hi-collection',
  clock: 'hi-clock',
  chart: 'hi-chart-bar',
  inbox: 'hi-inbox',
  alert: 'hi-exclamation',
  search: 'hi-search',
  x: 'hi-x',
  check: 'hi-check',
  chevron: 'hi-chevron-down',
  'chevron-up': 'hi-chevron-double-up',
  'arrow-left': 'hi-arrow-left',
  plus: 'hi-plus',
  external: 'hi-external-link',
  shield: 'hi-shield-check',
  filter: 'hi-filter',
  refresh: 'hi-refresh'
}

const iconName = computed(() => ICON_MAP[props.name])
const boxStyle = computed(() => ({ width: `${props.size}px`, height: `${props.size}px` }))
</script>

<template>
  <span class="wf-icon" :style="boxStyle" aria-hidden="true">
    <v-icon :name="iconName" :scale="size / 24" />
  </span>
</template>

<style scoped>
.wf-icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex: 0 0 auto;
  color: currentColor;
  line-height: 0;
}
</style>

