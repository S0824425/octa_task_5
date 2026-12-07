export type Scenario = 'auto' | 'fail429' | 'fail500' | 'fail409' | 'empty' | 'slow'

export function getScenario(query: Record<string, unknown>): Scenario {
  const raw = query.scenario
  if (typeof raw !== 'string') return 'auto'
  return (['fail429', 'fail500', 'fail409', 'empty', 'slow'] as const).includes(raw as Scenario)
    ? (raw as Scenario)
    : 'auto'
}

export async function applyScenario(scenario: Scenario): Promise<void> {
  if (scenario === 'slow') {
    await new Promise((resolve) => setTimeout(resolve, 1500))
  }
  if (scenario === 'fail429') {
    throw createError({
      statusCode: 429,
      statusMessage: 'Too Many Requests',
      message: 'Слишком много запросов. Подождите немного и повторите попытку.'
    })
  }
  if (scenario === 'fail500') {
    throw createError({
      statusCode: 500,
      statusMessage: 'Internal Server Error',
      message: 'Сервис временно недоступен. Попробуйте повторить запрос.'
    })
  }
}

export function assertNotConflict(scenario: Scenario): void {
  if (scenario === 'fail409') {
    throw createError({
      statusCode: 409,
      statusMessage: 'Conflict',
      message: 'Заявку уже изменил другой оператор. Обновите данные и повторите изменение.'
    })
  }
}

export function customerById(id?: string | null) {
  if (!id) return undefined
  return apiCustomers.find((customer) => customer.id === id)
}

export function userById(id?: string | null) {
  if (!id) return undefined
  return apiUsers.find((user) => user.id === id)
}

export function categoryById(id?: string | null) {
  if (!id) return undefined
  return apiCategories.find((category) => category.id === id)
}

