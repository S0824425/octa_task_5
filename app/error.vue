<script setup lang="ts">
const props = defineProps<{ error: { statusCode?: number; statusMessage?: string } }>()

useHead({ title: `${props.error.statusCode || 404} — Страница не найдена` })

function goHome(): void {
  clearError({ redirect: '/' })
}
</script>

<template>
  <div class="wf-notfound">
    <div class="wf-notfound__card">
      <span class="wf-notfound__code">{{ error.statusCode || 404 }}</span>
      <h1 class="wf-notfound__title">Страница не найдена</h1>
      <button type="button" class="wf-notfound__action" @click="goHome">На главную</button>
    </div>
  </div>
</template>

<style scoped>
.wf-notfound {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 100vh;
  padding: 48px var(--octagon-spacing-xl);
  background: var(--octagon-color-bg-page);
  color: var(--octagon-color-text-primary);
  font-family: var(--octagon-font);
}

.wf-notfound__card {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--octagon-spacing-lg);
  width: min(480px, 100%);
  padding: var(--octagon-spacing-2xl);
  text-align: center;
}

.wf-notfound__code {
  font-size: 28px;
  font-weight: 600;
  color: var(--octagon-color-text-accent);
}

.wf-notfound__title {
  font-size: 20px;
  font-weight: 600;
  line-height: 28px;
}

.wf-notfound__action {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  height: 40px;
  padding: 0 var(--octagon-spacing-lg);
  border: 0;
  border-radius: var(--octagon-radius-md);
  background-image: var(--octagon-gradient-action);
  color: var(--octagon-color-text-inverse);
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
}

.wf-notfound__action:hover {
  background-image: var(--octagon-gradient-action-hover);
}

.wf-notfound__action:focus-visible {
  outline: none;
  box-shadow: 0 0 0 2px var(--octagon-color-bg-page), 0 0 0 4px var(--octagon-color-text-accent);
}
</style>
