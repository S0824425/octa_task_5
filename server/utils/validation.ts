import { z } from 'zod'
import { REQUEST_PRIORITIES, REQUEST_STATUSES } from '#shared/domain/requests'

export const idSchema = z.string().trim().min(1).max(64)

export const loginSchema = z.object({
  email: z.string().trim().email().max(200),
  password: z.string().min(1).max(200)
})

export const listQuerySchema = z.object({
  q: z.string().trim().max(200).optional(),
  status: z.enum(['all', ...REQUEST_STATUSES]).optional(),
  priority: z.enum(['all', ...REQUEST_PRIORITIES]).optional(),
  assignee: z.string().trim().max(64).optional(),
  customer: z.string().trim().max(64).optional(),
  category: z.string().trim().max(64).optional(),
  sort: z.enum(['updated_desc', 'priority_desc', 'number_asc']).optional(),
  page: z.coerce.number().int().min(1).max(10_000).optional(),
  per_page: z.coerce.number().int().min(1).max(50).optional()
})

export type ListQuery = z.infer<typeof listQuerySchema>

export const requestPatchSchema = z
  .object({
    status: z.enum(REQUEST_STATUSES).optional(),
    priority: z.enum(REQUEST_PRIORITIES).optional(),
    assignee_id: z.string().trim().max(64).nullable().optional(),
    version: z.number().int().min(0).optional()
  })
  .refine((value) => Object.keys(value).some((key) => key !== 'version'), {
    message: 'Нужно передать хотя бы одно изменение.'
  })

export const requestCreateSchema = z.object({
  title: z.string().trim().min(5, 'Слишком короткое название').max(200),
  description: z.string().trim().max(5000).optional(),
  priority: z.enum(REQUEST_PRIORITIES).optional(),
  category_id: z.string().trim().max(64).nullable().optional(),
  customer_id: z.string().trim().max(64).nullable().optional()
})

export const commentCreateSchema = z.object({
  body: z.string().trim().min(1, 'Комментарий не может быть пустым.').max(4000),
  internal: z.boolean().optional()
})

export const userCreateSchema = z.object({
  name: z.string().trim().min(2).max(120),
  email: z.string().trim().email().max(200),
  password: z.string().min(6, 'Минимум 6 символов').max(200),
  role: z.enum(['client', 'operator', 'agent', 'admin']),
  customer_id: z.string().trim().max(64).nullable().optional()
})

export const userPatchSchema = z.object({
  is_active: z.boolean().optional(),
  role: z.enum(['client', 'operator', 'agent', 'admin']).optional()
})

export function parseWith<T>(schema: z.ZodType<T>, input: unknown): T {
  const result = schema.safeParse(input)
  if (!result.success) {
    const first = result.error.issues[0]
    throw createError({
      statusCode: 422,
      statusMessage: 'Unprocessable Entity',
      message: first?.message ?? 'Некорректные данные запроса.',
      data: { issues: result.error.issues.map((issue) => ({ path: issue.path.join('.'), message: issue.message })) }
    })
  }
  return result.data
}

