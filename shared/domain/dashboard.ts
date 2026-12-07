import type { RequestStatus } from './roles'

export interface DashboardCounts {
  new: number
  'in-progress': number
  waiting: number
  resolved: number
}

/** Общая агрегация статусов для дашборда (сервер и клиент). */
export function aggregateRequestStats(items: Array<{ status: string }>): DashboardCounts {
  const groups: Record<keyof DashboardCounts, RequestStatus[]> = {
    new: ['new'],
    'in-progress': ['in-progress', 'assigned'],
    waiting: ['waiting'],
    resolved: ['resolved', 'closed']
  }
  const counts: DashboardCounts = { new: 0, 'in-progress': 0, waiting: 0, resolved: 0 }
  for (const item of items) {
    for (const key of Object.keys(groups) as Array<keyof DashboardCounts>) {
      if (groups[key].includes(item.status as RequestStatus)) counts[key] += 1
    }
  }
  return counts
}
