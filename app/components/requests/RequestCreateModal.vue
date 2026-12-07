<script setup lang="ts">
import type { CategoryView, CustomerView } from '~/types/request'
import { PRIORITY_OPTIONS } from '~/utils/requestMeta'
import { resolveApiError } from '~/utils/apiErrors'
import { createRequest, loadDictionaries, type DictionaryLists } from '~/composables/useRequests'

const open = defineModel<boolean>('open', { required: true })
const emit = defineEmits<{ created: [id: string] }>()

const { allow, role } = useAuth()

const title = ref('')
const description = ref('')
const priority = ref<string>('normal')
const categoryId = ref<string>('')
const customerId = ref<string>('')
const submitting = ref(false)
const formError = ref('')
const fieldErrors = ref<{ title?: string; description?: string }>({})

const dictionaries = ref<DictionaryLists | null>(null)

const customers = computed<CustomerView[]>(() =>
  (dictionaries.value?.customers ?? []).map((customer) => ({ ...customer, company: customer.company ?? customer.name }))
)
const categories = computed<CategoryView[]>(() => dictionaries.value?.categories ?? [])

const customerOptions = computed(() => customers.value.map((customer) => ({ value: customer.id, label: customer.company })))
const categoryOptions = computed(() => [
  { value: '', label: 'Без категории' },
  ...categories.value.map((category) => ({ value: category.id, label: category.name }))
])
const priorityOptions = PRIORITY_OPTIONS.map((option) => ({ value: option.value, label: option.label }))

async function ensureDictionaries(): Promise<void> {
  if (dictionaries.value) return
  try {
    dictionaries.value = await loadDictionaries()
    if (role.value === 'client' && dictionaries.value.customers[0]) {
      customerId.value = dictionaries.value.customers[0].id
    }
  } catch {
    dictionaries.value = { customers: [], users: [], categories: [] }
  }
}

watch(open, (isOpen) => {
  if (!isOpen) return
  formError.value = ''
  fieldErrors.value = {}
  void ensureDictionaries()
})
function validate(): boolean {
  const next: typeof fieldErrors.value = {}
  if (title.value.trim().length < 5) next.title = 'Минимум 5 символов.'
  if (description.value.trim().length > 5000) next.description = 'Слишком длинное описание.'
  fieldErrors.value = next
  return Object.keys(next).length === 0
}

async function submit(): Promise<void> {
  formError.value = ''
  if (!validate()) return
  submitting.value = true
  try {
    const created = await createRequest({
      title: title.value.trim(),
      description: description.value.trim() || undefined,
      priority: priority.value,
      category_id: categoryId.value || null,
      customer_id: allow('requests.viewAll') ? customerId.value || null : null
    })
    title.value = ''
    description.value = ''
    priority.value = 'normal'
    categoryId.value = ''
    emit('created', created.id)
    open.value = false
  } catch (error) {
    formError.value = resolveApiError(error, 'Не удалось создать заявку.').message
  } finally {
    submitting.value = false
  }
}
</script>

<template>
  <AppModal v-model:open="open" title="Новая заявка" description="Опишите проблему — оператор назначит исполнителя.">
    <form id="create-request-form" class="wf-create" novalidate @submit.prevent="submit">
      <p v-if="formError" class="wf-create__error" role="alert">{{ formError }}</p>

      <AppField v-model="title" label="Тема" placeholder="Коротко о проблеме" :error="fieldErrors.title" required />

      <label class="wf-create__field">
        <span class="wf-create__label">Описание</span>
        <textarea
          v-model="description"
          class="wf-create__textarea"
          :class="{ 'wf-create__textarea--error': fieldErrors.description }"
          rows="4"
          maxlength="5000"
          placeholder="Что произошло и что уже проверили?"
        />
        <span v-if="fieldErrors.description" class="wf-create__hint wf-create__hint--error">{{ fieldErrors.description }}</span>
      </label>

      <div class="wf-create__grid">
        <div class="wf-create__field">
          <span class="wf-create__label">Приоритет</span>
          <AppSelect v-model="priority" :options="priorityOptions" aria-label="Приоритет новой заявки" />
        </div>
        <div class="wf-create__field">
          <span class="wf-create__label">Категория</span>
          <AppSelect v-model="categoryId" :options="categoryOptions" aria-label="Категория новой заявки" />
        </div>
      </div>

      <div v-if="allow('requests.viewAll')" class="wf-create__field">
        <span class="wf-create__label">Клиент</span>
        <AppSelect v-model="customerId" :options="customerOptions" placeholder="Выберите клиента" aria-label="Клиент новой заявки" />
      </div>
    </form>

    <template #footer>
      <AppButton variant="secondary" @click="open = false">Отмена</AppButton>
      <AppButton type="submit" form="create-request-form" :loading="submitting">Создать</AppButton>
    </template>
  </AppModal>
</template>

<style scoped>
.wf-create {
  display: flex;
  flex-direction: column;
  gap: var(--octagon-spacing-lg);
}

.wf-create__error {
  padding: 10px 12px;
  border-radius: var(--octagon-radius-md);
  background: rgba(73, 41, 64, 0.6);
  border: 1px solid var(--octagon-status-escalated-bg);
  color: var(--octagon-status-escalated-fg);
  font-size: 12px;
  line-height: 18px;
}

.wf-create__field {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.wf-create__label {
  font-size: 12px;
  font-weight: 600;
}

.wf-create__textarea {
  min-height: 104px;
  padding: 12px 14px;
  background: var(--octagon-color-bg-page);
  border: 1px solid var(--octagon-color-border-default);
  border-radius: var(--octagon-radius-md);
  color: var(--octagon-color-text-primary);
  font-size: 13px;
  line-height: 20px;
  resize: vertical;
}

.wf-create__textarea:focus-visible {
  outline: none;
  border-color: var(--octagon-color-text-accent);
  box-shadow: 0 0 0 3px rgba(121, 206, 232, 0.16);
}

.wf-create__textarea--error {
  border-color: var(--octagon-status-escalated-fg);
}

.wf-create__hint {
  font-size: 12px;
}

.wf-create__hint--error {
  color: var(--octagon-status-escalated-fg);
}

.wf-create__grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: var(--octagon-spacing-md);
}

@media (max-width: 520px) {
  .wf-create__grid {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>


