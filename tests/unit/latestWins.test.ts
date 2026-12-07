import { describe, expect, it } from 'vitest'
import { createLatestWins } from '../../app/utils/latest'

function deferred<T>() {
  let resolve!: (value: T) => void
  const promise = new Promise<T>((res) => {
    resolve = res
  })
  return { promise, resolve }
}

describe('BUG-2: устаревший ответ поиска', () => {
  it('возвращает последний результат, если старый запрос завершился позже', async () => {
    const latest = createLatestWins<string>()
    const slowOld = deferred<string>()
    const fastNew = deferred<string>()

    const oldCall = latest(() => slowOld.promise)
    const newCall = latest(() => fastNew.promise)

    // Новый запрос завершился первым.
    fastNew.resolve('new')
    expect(await newCall).toBe('new')

    // Старый завершился позже — не должен перетереть новый.
    slowOld.resolve('old')
    expect(await oldCall).toBe('new')
  })

  it('последовательные запросы возвращают свои результаты', async () => {
    const latest = createLatestWins<number>()
    expect(await latest(async () => 1)).toBe(1)
    expect(await latest(async () => 2)).toBe(2)
  })
})
