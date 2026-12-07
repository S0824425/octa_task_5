<script setup lang="ts">
import type { Comment } from '~/types/request'

const props = defineProps<{ comments: Comment[]; busy?: boolean }>()
const emit = defineEmits<{ submit: [body: string] }>()

const draft = ref('')
const error = ref('')
const submitting = ref(false)

watch(
  () => props.busy,
  (busy) => {
    if (!busy) submitting.value = false
  }
)

function submitComment(): void {
  if (submitting.value || props.busy) return
  const value = draft.value.trim()
  if (!value) {
    error.value = 'Введите текст комментария, чтобы отправить его.'
    return
  }
  error.value = ''
  submitting.value = true
  draft.value = ''
  emit('submit', value)
}

function onKeydown(event: KeyboardEvent): void {
  if (event.key === 'Enter' && (event.metaKey || event.ctrlKey)) {
    event.preventDefault()
    submitComment()
  }
}
</script>

<template>
  <div class="wf-comments">
    <ul v-if="props.comments.length > 0" class="wf-comments__list">
      <li v-for="comment in props.comments" :key="comment.id" class="wf-comment" :class="{ 'wf-comment--internal': comment.internal }">
        <AppAvatar :initials="comment.initials" :size="32" />
        <div class="wf-comment__body">
          <div class="wf-comment__head">
            <span class="wf-comment__author">{{ comment.author }}</span>
            <span v-if="comment.internal" class="wf-comment__tag">Внутренний</span>
            <time class="wf-comment__time" :datetime="comment.createdAt">{{ relativeFromNow(comment.createdAt) }}</time>
          </div>
          <p class="wf-comment__text">{{ comment.body }}</p>
        </div>
      </li>
    </ul>
    <AppEmptyState
      v-else
      title="Комментариев пока нет"
      description="Начните обсуждение — клиент и исполнитель увидят ваш ответ."
      icon="inbox"
    />
    <form class="wf-comments__form" data-testid="comment-form" @submit.prevent="submitComment">
      <label class="wf-comments__label" for="comment-draft">Новый комментарий</label>
      <textarea
        id="comment-draft"
        v-model="draft"
        class="wf-comments__input"
        :class="{ 'wf-comments__input--error': error }"
        rows="3"
        placeholder="Напишите ответ клиенту или заметку для команды…"
        :aria-invalid="error ? 'true' : undefined"
        :aria-describedby="error ? 'comment-error' : 'comment-hint'"
        @keydown="onKeydown"
      />
      <p v-if="error" id="comment-error" class="wf-comments__error" role="alert">{{ error }}</p>
      <div class="wf-comments__actions">
        <span id="comment-hint" class="wf-comments__hint">Ctrl + Enter — отправить</span>
        <AppButton type="submit" size="sm" :disabled="props.busy || submitting">Отправить</AppButton>
      </div>
    </form>
  </div>
</template>

<style scoped>
.wf-comments {
  display: flex;
  flex-direction: column;
  gap: var(--octagon-spacing-lg);
}

.wf-comments__list {
  display: flex;
  flex-direction: column;
  gap: var(--octagon-spacing-md);
}

.wf-comment {
  display: flex;
  gap: var(--octagon-spacing-md);
  padding: var(--octagon-spacing-md);
  background: var(--octagon-color-bg-page);
  border: 1px solid var(--octagon-color-border-subtle);
  border-radius: var(--octagon-radius-md);
}

.wf-comment--internal {
  background: rgba(48, 43, 105, 0.55);
  border-color: var(--octagon-color-border-default);
}

.wf-comment__body {
  flex: 1;
  min-width: 0;
}

.wf-comment__head {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--octagon-spacing-sm);
}

.wf-comment__author {
  font-size: 13px;
  font-weight: 600;
}

.wf-comment__tag {
  padding: 1px 8px;
  border-radius: var(--octagon-radius-full);
  background: var(--octagon-status-new-bg);
  color: var(--octagon-status-new-fg);
  font-size: 10px;
  font-weight: 600;
  letter-spacing: 0.03em;
  text-transform: uppercase;
}

.wf-comment__time {
  margin-left: auto;
  font-size: 11px;
  color: var(--octagon-color-text-secondary);
}

.wf-comment__text {
  margin-top: 4px;
  font-size: 13px;
  line-height: 20px;
  color: var(--octagon-color-text-primary);
}

.wf-comments__form {
  display: flex;
  flex-direction: column;
  gap: var(--octagon-spacing-sm);
}

.wf-comments__label {
  font-size: 12px;
  font-weight: 600;
  color: var(--octagon-color-text-primary);
}

.wf-comments__input {
  width: 100%;
  min-height: 84px;
  padding: 12px 14px;
  background: var(--octagon-color-bg-page);
  border: 1px solid var(--octagon-color-border-default);
  border-radius: var(--octagon-radius-md);
  color: var(--octagon-color-text-primary);
  font-size: 13px;
  line-height: 20px;
  resize: vertical;
  transition: border-color 0.15s ease;
}

.wf-comments__input::placeholder {
  color: var(--octagon-color-text-secondary);
}

.wf-comments__input:focus-visible {
  outline: none;
  border-color: var(--octagon-color-text-accent);
  box-shadow: 0 0 0 3px rgba(121, 206, 232, 0.16);
}

.wf-comments__input--error {
  border-color: var(--octagon-status-escalated-fg);
}

.wf-comments__error {
  font-size: 12px;
  color: var(--octagon-status-escalated-fg);
}

.wf-comments__actions {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--octagon-spacing-md);
}

.wf-comments__hint {
  font-size: 11px;
  color: var(--octagon-color-text-muted);
}

@media (max-width: 767px) {
  .wf-comments__actions {
    flex-direction: column-reverse;
    align-items: stretch;
  }
}
</style>
