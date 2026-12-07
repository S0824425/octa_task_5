const MSK_OFFSET_MINUTES = 600

function toMsk(iso: string): Date {
  return new Date(new Date(iso).getTime() + MSK_OFFSET_MINUTES * 60_000)
}

export function formatDateTime(iso: string): string {
  if (!iso) return '—'
  const date = toMsk(iso)
  const day = String(date.getUTCDate()).padStart(2, '0')
  const month = String(date.getUTCMonth() + 1).padStart(2, '0')
  const hours = String(date.getUTCHours()).padStart(2, '0')
  const minutes = String(date.getUTCMinutes()).padStart(2, '0')
  return `${day}.${month}.${date.getUTCFullYear()}, ${hours}:${minutes}`
}

export function formatDate(iso: string): string {
  if (!iso) return '—'
  const date = toMsk(iso)
  const day = String(date.getUTCDate()).padStart(2, '0')
  const month = String(date.getUTCMonth() + 1).padStart(2, '0')
  return `${day}.${month}.${date.getUTCFullYear()}`
}

export function formatTime(iso: string): string {
  if (!iso) return '—'
  const date = toMsk(iso)
  return `${String(date.getUTCHours()).padStart(2, '0')}:${String(date.getUTCMinutes()).padStart(2, '0')}`
}

export function relativeFromNow(iso: string): string {
  if (!iso) return '—'
  const diffMinutes = Math.round((NOW_REFERENCE.getTime() - new Date(iso).getTime()) / 60_000)
  if (diffMinutes < 1) return 'только что'
  if (diffMinutes < 60) return `${diffMinutes} мин назад`
  const diffHours = Math.round(diffMinutes / 60)
  if (diffHours < 24) return `${diffHours} ч назад`
  const diffDays = Math.round(diffHours / 24)
  if (diffDays === 1) return 'вчера'
  if (diffDays < 7) return `${diffDays} дн назад`
  return formatDate(iso)
}

const NOW_REFERENCE = new Date('2026-12-02T13:14:00+10:00')

export function initialsOf(name: string): string {
  const parts = name
    .replace(/[«»"]/g, '')
    .split(/\s+/)
    .filter(Boolean)
  if (parts.length === 0) return '—'
  if (parts.length === 1) return parts[0]!.slice(0, 2).toUpperCase()
  return `${parts[0]!.charAt(0)}${parts[parts.length - 1]!.charAt(0)}`.toUpperCase()
}
