import { defineStore } from 'pinia'
import type { Comment, RequestDetail, RequestPriority, RequestStatus, RequestSummary } from '~/types/request'
import { resolveApiError, type ResolvedApiError } from '~/utils/apiErrors'
import { loadRequestDetail, patchRequest, postComment } from '~/composables/useRequests'

type PatchKind = 'status' | 'priority' | 'assignee'

export interface UndoChange {
  id: string
  kind: PatchKind
  value: string | null
  label: string
}

export interface MutationOutcome {
  ok: boolean
  error?: ResolvedApiError
}

interface RequestEntityState {
  byId: Record<string, RequestDetail>
  summaries: Record<string, RequestSummary>
  versions: Record<string, number>
  pending: Record<string, boolean>
  lastUndo: UndoChange | null
}

export const useRequestEntityStore = defineStore('request-entity', {
  state: (): RequestEntityState => ({
    byId: {},
    summaries: {},
    versions: {},
    pending: {},
    lastUndo: null
  }),

  getters: {
    entity: (state) => (id: string): RequestDetail | undefined => state.byId[id],
    isPending: (state) => (id: string): boolean => Boolean(state.pending[id]),
    canUndo: (state): boolean => state.lastUndo !== null
  },

  actions: {
    /** Кладём серверную заявку в единый кэш (более свежие локальные версии не затираем). */
    hydrate(detail: RequestDetail): void {
      const known = this.versions[detail.id] ?? 0
      if (this.byId[detail.id] && known > (detail.version ?? 0)) return
      this.byId[detail.id] = detail
      this.summaries[detail.id] = detail
      this.versions[detail.id] = detail.version ?? known
    },

    /** Список отдаёт только краткие данные — кладём их в отдельный кэш. */
    hydrateSummary(summary: RequestSummary): void {
      this.summaries[summary.id] = summary
    },

    /** Сливаем серверный список с локальными изменениями, сделанными в карточке. */
    mergeSummaries(list: RequestSummary[]): RequestSummary[] {
      return list.map((item) => {
        const shared = this.summaries[item.id]
        return shared
          ? { ...item, status: shared.status, priority: shared.priority, assignee: shared.assignee }
          : item
      })
    },

    async mutate(
      id: string,
      kind: PatchKind,
      value: string | null,
      label: string,
      resolveAssignee?: (id: string | null) => RequestDetail['assignee'],
      fault?: string
    ): Promise<MutationOutcome> {
      const current = this.byId[id]
      if (!current || this.pending[id]) return { ok: false }

      const previous: UndoChange = {
        id,
        kind,
        value:
          kind === 'status' ? current.status : kind === 'priority' ? current.priority : current.assignee?.id ?? null,
        label
      }

      this.pending[id] = true
      // Optimistic update — интерфейс меняется сразу.
      const optimistic: RequestDetail = { ...current, updatedAt: new Date().toISOString() }
      if (kind === 'status') optimistic.status = value as RequestStatus
      if (kind === 'priority') optimistic.priority = value as RequestPriority
      if (kind === 'assignee') optimistic.assignee = value === null ? undefined : resolveAssignee ? resolveAssignee(value) : current.assignee
      this.byId[id] = optimistic
      this.summaries[id] = optimistic

      try {
        const payload =
          kind === 'status'
            ? { status: (value as RequestStatus | null) ?? undefined, version: this.versions[id], scenario: fault }
            : kind === 'priority'
              ? { priority: (value as RequestPriority | null) ?? undefined, version: this.versions[id], scenario: fault }
              : { assignee_id: value, version: this.versions[id], scenario: fault }

        const result = await patchRequest(id, payload)
        this.byId[id] = result.detail
        this.versions[id] = result.detail.version ?? this.versions[id] ?? 0
        this.lastUndo = previous
        this.summaries[id] = result.detail
        return { ok: true }
      } catch (error) {
        const resolved = resolveApiError(error, 'Не удалось сохранить изменение.')
        if (resolved.statusCode === 409) {
          // Конфликт версий: подтягиваем серверную правду, чтобы следующая попытка не повторила конфликт.
          try {
            const fresh = await loadRequestDetail(id)
            this.byId[id] = fresh
            this.summaries[id] = fresh
            this.versions[id] = fresh.version ?? 0
            return { ok: false, error: resolved }
          } catch {
            // ниже — обычный откат
          }
        }
        this.byId[id] = current
        this.summaries[id] = current
        return { ok: false, error: resolved }
      } finally {
        this.pending[id] = false
      }
    },

    async undoLastChange(resolveAssignee?: (id: string | null) => RequestDetail['assignee']): Promise<MutationOutcome> {
      const undo = this.lastUndo
      if (!undo) return { ok: false }
      this.lastUndo = null
      return await this.mutate(undo.id, undo.kind, undo.value, 'Возврат значения', resolveAssignee)
    },

    async addComment(id: string, body: string, author: string): Promise<MutationOutcome> {
      const current = this.byId[id]
      if (!current) return { ok: false }

      const tempId = `optimistic-${Date.now()}`
      const temp: Comment = {
        id: tempId,
        author,
        initials: author.slice(0, 1).toUpperCase(),
        createdAt: new Date().toISOString(),
        body
      }
      this.byId[id] = { ...current, comments: [...current.comments, temp] }

      try {
        const saved = await postComment(id, body, author)
        const latest = this.byId[id]
        if (latest) {
          this.byId[id] = {
            ...latest,
            comments: latest.comments.map((comment) => (comment.id === tempId ? saved : comment))
          }
        }
        return { ok: true }
      } catch (error) {
        const latest = this.byId[id]
        if (latest) this.byId[id] = { ...latest, comments: latest.comments.filter((c) => c.id !== tempId) }
        return { ok: false, error: resolveApiError(error, 'Не удалось добавить комментарий.') }
      }
    }
  }
})









