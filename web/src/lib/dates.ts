/** Calendar dates are local YYYY-MM-DD strings, so they never shift between time zones. */
export function toDateKey(date: Date): string {
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${date.getFullYear()}-${month}-${day}`
}

export const today = () => toDateKey(new Date())

export function parseDateKey(key: string): Date {
  const [year, month, day] = key.split('-').map(Number)
  return new Date(year, month - 1, day)
}

export function addDays(key: string, days: number): string {
  const date = parseDateKey(key)
  date.setDate(date.getDate() + days)
  return toDateKey(date)
}

/** Whole days from today; negative means the past. Rounding absorbs DST shifts. */
export function daysFromToday(key: string): number {
  return Math.round((parseDateKey(key).getTime() - parseDateKey(today()).getTime()) / 86_400_000)
}

export function formatDate(key: string): string {
  const date = parseDateKey(key)
  return date.toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: date.getFullYear() === new Date().getFullYear() ? undefined : 'numeric',
  })
}

export function formatRelative(key: string): string {
  const days = daysFromToday(key)
  if (days === 0) return 'Today'
  if (days === 1) return 'Tomorrow'
  if (days === -1) return 'Yesterday'
  if (days < 0) return `${-days} days ago`
  if (days < 7) return parseDateKey(key).toLocaleDateString('en-GB', { weekday: 'long' })
  return formatDate(key)
}
