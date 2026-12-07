<script setup lang="ts">

interface DropdownOption {
  value: string
  label: string
  hint?: string
}

const props = defineProps<{
  options: DropdownOption[]
  placeholder?: string
  compact?: boolean
  icon?: import('~/components/base/AppIcon.vue').IconName
  disabled?: boolean
  ariaLabel?: string
}>()

const model = defineModel<string>({ required: true })

const open = ref(false)
const activeIndex = ref(-1)
const triggerRef = ref<HTMLButtonElement | null>(null)
const listRef = ref<HTMLUListElement | null>(null)

const selected = computed(() => props.options.find((option) => option.value === model.value))

function toggle(): void {
  if (props.disabled) return
  if (open.value) {
    close()
  } else {
    openMenu()
  }
}

function openMenu(): void {
  open.value = true
  activeIndex.value = Math.max(0, props.options.findIndex((option) => option.value === model.value))
  nextTick(() => focusOption(activeIndex.value))
}

function close(focusTrigger = true): void {
  open.value = false
  activeIndex.value = -1
  if (focusTrigger) triggerRef.value?.focus()
}

function select(option: DropdownOption): void {
  model.value = option.value
  close()
}

function focusOption(index: number): void {
  const items = listRef.value?.querySelectorAll<HTMLElement>('[role="option"]')
  items?.[index]?.focus()
}

function onTriggerKeydown(event: KeyboardEvent): void {
  if (props.disabled) return
  if (['ArrowDown', 'ArrowUp', 'Enter', ' '].includes(event.key)) {
    event.preventDefault()
    openMenu()
  }
}

function onListKeydown(event: KeyboardEvent): void {
  const last = props.options.length - 1
  if (event.key === 'ArrowDown') {
    event.preventDefault()
    activeIndex.value = activeIndex.value >= last ? 0 : activeIndex.value + 1
    focusOption(activeIndex.value)
  } else if (event.key === 'ArrowUp') {
    event.preventDefault()
    activeIndex.value = activeIndex.value <= 0 ? last : activeIndex.value - 1
    focusOption(activeIndex.value)
  } else if (event.key === 'Home') {
    event.preventDefault()
    activeIndex.value = 0
    focusOption(0)
  } else if (event.key === 'End') {
    event.preventDefault()
    activeIndex.value = last
    focusOption(last)
  } else if (event.key === 'Escape') {
    event.preventDefault()
    event.stopPropagation()
    close()
  } else if (event.key === 'Tab') {
    open.value = false
  }
}

function onDocumentClick(event: MouseEvent): void {
  if (!open.value) return
  const target = event.target as Node | null
  if (target && !listRef.value?.contains(target) && !triggerRef.value?.contains(target)) {
    close(false)
  }
}

onMounted(() => document.addEventListener('click', onDocumentClick))
onBeforeUnmount(() => document.removeEventListener('click', onDocumentClick))
</script>

<template>
  <div class="wf-select" :class="{ 'wf-select--compact': compact, 'wf-select--open': open }">
    <button
      ref="triggerRef"
      type="button"
      class="wf-select__trigger"
      :aria-label="ariaLabel"
      aria-haspopup="listbox"
      :aria-expanded="open"
      :aria-disabled="disabled || undefined"
      :disabled="disabled"
      @click="toggle"
      @keydown="onTriggerKeydown"
    >
      <AppIcon v-if="props.icon" :name="props.icon" :size="16" />
      <span class="wf-select__value">{{ selected?.label ?? placeholder ?? 'Выбрать' }}</span>
      <AppIcon name="chevron" :size="16" class="wf-select__chevron" />
    </button>
    <ul
      v-if="open"
      ref="listRef"
      class="wf-select__list"
      role="listbox"
      :aria-label="ariaLabel"
      @keydown="onListKeydown"
    >
      <li
        v-for="(option, index) in options"
        :key="option.value"
        role="option"
        :aria-selected="option.value === model"
        tabindex="-1"
        class="wf-select__option"
        :class="{ 'wf-select__option--active': option.value === model, 'wf-select__option--focused': index === activeIndex }"
        @click="select(option)"
        @mouseenter="activeIndex = index"
      >
        <span class="wf-select__option-label">
          {{ option.label }}
          <small v-if="option.hint">{{ option.hint }}</small>
        </span>
        <AppIcon v-if="option.value === model" name="check" :size="16" />
      </li>
    </ul>
  </div>
</template>

<style scoped>
.wf-select {
  position: relative;
  min-width: 168px;
}

.wf-select--compact {
  min-width: 136px;
}

.wf-select__trigger {
  display: flex;
  align-items: center;
  gap: var(--octagon-spacing-sm);
  width: 100%;
  height: 40px;
  padding: 0 var(--octagon-spacing-md);
  background: var(--octagon-color-bg-surface);
  border: 1px solid var(--octagon-color-border-default);
  border-radius: var(--octagon-radius-md);
  color: var(--octagon-color-text-primary);
  font-size: 13px;
  cursor: pointer;
  transition: border-color 0.15s ease, background-color 0.15s ease;
}

.wf-select__trigger:disabled {
  color: var(--octagon-color-text-disabled);
  cursor: not-allowed;
  opacity: 0.7;
}

.wf-select__trigger:hover:not(:disabled) {
  border-color: var(--octagon-color-border-strong);
  background: var(--octagon-color-bg-subtle);
}

.wf-select__trigger:focus-visible {
  outline: none;
  border-color: var(--octagon-color-text-accent);
  box-shadow: 0 0 0 3px rgba(121, 206, 232, 0.18);
}

.wf-select__value {
  flex: 1;
  text-align: left;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.wf-select__chevron {
  color: var(--octagon-color-text-secondary);
  transition: transform 0.15s ease;
}

.wf-select--open .wf-select__chevron {
  transform: rotate(180deg);
}

.wf-select__list {
  position: absolute;
  z-index: 40;
  top: calc(100% + 6px);
  left: 0;
  right: 0;
  min-width: 100%;
  max-height: 280px;
  overflow-y: auto;
  margin: 0;
  padding: 6px;
  background: var(--octagon-color-bg-surface);
  border: 1px solid var(--octagon-color-border-strong);
  border-radius: var(--octagon-radius-md);
  box-shadow: 0 16px 32px rgba(9, 7, 30, 0.55);
}

.wf-select__option {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--octagon-spacing-sm);
  padding: 9px 10px;
  border-radius: var(--octagon-radius-md);
  color: var(--octagon-color-text-primary);
  font-size: 13px;
  cursor: pointer;
  outline: none;
}

.wf-select__option-label {
  display: flex;
  align-items: center;
  gap: 8px;
}

.wf-select__option small {
  color: var(--octagon-color-text-secondary);
  font-size: 11px;
}

.wf-select__option--focused,
.wf-select__option:hover {
  background: var(--octagon-color-bg-subtle);
}

.wf-select__option--active {
  color: var(--octagon-color-text-accent);
}

.wf-select__option:focus-visible {
  box-shadow: inset 0 0 0 1px var(--octagon-color-text-accent);
}

@media (max-width: 767px) {
  .wf-select {
    flex: 1 1 100%;
    width: 100%;
    min-width: 0;
  }

  .wf-select--compact {
    min-width: 0;
  }
}
</style>



