export function initialsFrom(name: string | null | undefined): string {
  if (!name) return '—'
  const parts = name.replace(/[«»"]/g, '').split(/\s+/).filter(Boolean)
  if (parts.length === 0) return '—'
  if (parts.length === 1) return parts[0]!.slice(0, 2).toUpperCase()
  return `${parts[0]!.charAt(0)}${parts[parts.length - 1]!.charAt(0)}`.toUpperCase()
}
