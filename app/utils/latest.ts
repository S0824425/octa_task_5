/**
 * Защита от устаревших ответов: если запрос завершился позже более нового,
 * возвращаем последний актуальный результат вместо старого.
 */
export function createLatestWins<T>() {
  let sequence = 0
  let lastValue: T | undefined

  return async (loader: () => Promise<T>): Promise<T | undefined> => {
    const id = ++sequence
    const value = await loader()
    if (id !== sequence) return lastValue
    lastValue = value
    return value
  }
}
