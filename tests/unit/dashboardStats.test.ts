import { describe, expect, it } from 'vitest'
import { aggregateRequestStats } from '../../shared/domain/dashboard'

describe('агрегация показателей обзора', () => {
  it('считает статусы по группам', () => {
    const stats = aggregateRequestStats([
      { status: 'new' },
      { status: 'new' },
      { status: 'assigned' },
      { status: 'in-progress' },
      { status: 'waiting' },
      { status: 'resolved' },
      { status: 'closed' },
      { status: 'escalated' }
    ])
    expect(stats).toEqual({ new: 2, 'in-progress': 2, waiting: 1, resolved: 2 })
  })

  it('пустой список даёт нули', () => {
    expect(aggregateRequestStats([])).toEqual({ new: 0, 'in-progress': 0, waiting: 0, resolved: 0 })
  })
})
