import { describe, expect, it } from 'vitest'
import { buildRequestQuery } from '../../app/composables/useRequests'

const base = {
  q: '',
  status: 'all',
  priority: 'all',
  assignee: 'all',
  customer: 'all',
  category: 'all',
  sort: 'updated_desc',
  page: 1,
  perPage: 10
}

describe('buildRequestQuery (URL state)', () => {
  it('не передаёт фильтры со значением all', () => {
    expect(buildRequestQuery(base, '')).toEqual({ page: 1, per_page: 10, sort: 'updated_desc' })
  })

  it('включает поиск и фильтры', () => {
    const query = buildRequestQuery(
      { ...base, status: 'new', priority: 'critical', assignee: 'u-2', category: 'cat-1' },
      '  CRM  '
    )
    expect(query).toMatchObject({ q: 'CRM', status: 'new', priority: 'critical', assignee: 'u-2', category: 'cat-1' })
  })

  it('пробелы в поиске не попадают в query', () => {
    expect(buildRequestQuery(base, '   ')).not.toHaveProperty('q')
  })
})
