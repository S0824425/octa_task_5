<script setup lang="ts">
withDefaults(defineProps<{ rows?: number; variant?: 'table' | 'cards' }>(), {
  rows: 6,
  variant: 'table'
})
</script>

<template>
  <div class="wf-skeleton" role="status" aria-live="polite" aria-label="Загрузка заявок">
    <template v-if="variant === 'table'">
      <div v-for="row in rows" :key="`row-${row}`" class="wf-skeleton__row">
        <span class="wf-skeleton__bar wf-skeleton__bar--id" />
        <span class="wf-skeleton__bar wf-skeleton__bar--title" />
        <span class="wf-skeleton__bar wf-skeleton__bar--short" />
        <span class="wf-skeleton__bar wf-skeleton__bar--short" />
        <span class="wf-skeleton__bar wf-skeleton__bar--pill" />
      </div>
    </template>
    <template v-else>
      <div v-for="card in rows" :key="`card-${card}`" class="wf-skeleton__card">
        <span class="wf-skeleton__bar wf-skeleton__bar--id" />
        <span class="wf-skeleton__bar wf-skeleton__bar--title" />
        <span class="wf-skeleton__bar wf-skeleton__bar--line" />
        <div class="wf-skeleton__card-foot">
          <span class="wf-skeleton__bar wf-skeleton__bar--pill" />
          <span class="wf-skeleton__bar wf-skeleton__bar--short" />
        </div>
      </div>
    </template>
    <span class="sr-only">Загрузка списка заявок…</span>
  </div>
</template>

<style scoped>
.wf-skeleton {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.wf-skeleton__row {
  display: flex;
  align-items: center;
  gap: var(--octagon-spacing-md);
  height: 64px;
  padding: 0 var(--octagon-spacing-lg);
  border-bottom: 1px solid var(--octagon-color-border-subtle);
}

.wf-skeleton__bar {
  display: block;
  height: 12px;
  border-radius: var(--octagon-radius-full);
  background: linear-gradient(90deg, #2b2760 0%, #3b367c 50%, #2b2760 100%);
  background-size: 200% 100%;
  animation: wf-shimmer 1.3s ease-in-out infinite;
}

.wf-skeleton__bar--id { width: 52px; }
.wf-skeleton__bar--title { flex: 1; max-width: 380px; height: 14px; }
.wf-skeleton__bar--short { width: 110px; }
.wf-skeleton__bar--line { width: 85%; }
.wf-skeleton__bar--pill { width: 92px; height: 22px; border-radius: var(--octagon-radius-full); }

.wf-skeleton__card {
  display: flex;
  flex-direction: column;
  gap: var(--octagon-spacing-md);
  padding: var(--octagon-spacing-lg);
  border-bottom: 1px solid var(--octagon-color-border-subtle);
}

.wf-skeleton__card-foot {
  display: flex;
  justify-content: space-between;
  gap: var(--octagon-spacing-lg);
}

@keyframes wf-shimmer {
  0% { background-position: 200% 0; }
  100% { background-position: -200% 0; }
}

@media (max-width: 767px) {
  .wf-skeleton__row {
    height: 76px;
    padding: 0 var(--octagon-spacing-md);
  }

  .wf-skeleton__bar--short {
    width: 64px;
  }
}
</style>
