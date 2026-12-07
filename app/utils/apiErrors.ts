export interface ResolvedApiError {
  statusCode: number
  title: string
  message: string
  retryable: boolean
}

const DEFAULT_MESSAGE = 'Не удалось получить данные. Попробуйте повторить запрос.'

/**
 * Приводит ошибку useFetch/useAsyncData (включая FetchError из Nitro) к понятному виду.
 */
export function resolveApiError(error: unknown, fallback = DEFAULT_MESSAGE): ResolvedApiError {
  const value = error as {
    statusCode?: number
    status?: number
    statusMessage?: string
    message?: string
    data?: { statusCode?: number; message?: string; statusMessage?: string }
  } | null

  const statusCode = value?.statusCode ?? value?.data?.statusCode ?? value?.status ?? 0
  const rawMessage = value?.data?.message ?? value?.message ?? value?.data?.statusMessage ?? ''

  if (statusCode === 401) {
    return {
      statusCode,
      title: 'Требуется вход',
      message: rawMessage || 'Сессия истекла. Войдите в систему повторно.',
      retryable: false
    }
  }

  if (statusCode === 403) {
    return {
      statusCode,
      title: 'Недостаточно прав',
      message: rawMessage || 'У вас нет доступа к этому действию.',
      retryable: false
    }
  }

  if (statusCode === 422) {
    return {
      statusCode,
      title: 'Некорректные данные',
      message: rawMessage || fallback,
      retryable: false
    }
  }

  if (statusCode === 409) {
    return {
      statusCode,
      title: 'Конфликт',
      message: rawMessage || 'Данные уже изменились. Обновите страницу.',
      retryable: false
    }
  }

  if (statusCode === 429) {
    return {
      statusCode,
      title: 'Слишком много запросов',
      message: rawMessage || 'Сервер ограничил частоту запросов. Подождите немного и повторите.',
      retryable: true
    }
  }

  if (statusCode >= 500) {
    return {
      statusCode,
      title: 'Ошибка сервера',
      message: 'Сервис временно недоступен. Проверьте подключение и повторите попытку.',
      retryable: true
    }
  }

  if (statusCode === 404) {
    return {
      statusCode,
      title: 'Не найдено',
      message: rawMessage || 'Запрашиваемые данные не найдены.',
      retryable: false
    }
  }

  return {
    statusCode,
    title: 'Не удалось загрузить данные',
    message: rawMessage || fallback,
    retryable: true
  }
}
