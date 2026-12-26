import { daysFromToday, toDateKey } from './dates'
import { settings } from './settings'
import type { Application } from './types'

export const isWaiting = (item: Application) => item.status === 'applied'

/** Days since sending, for applications still waiting. */
export const daysWaiting = (item: Application) =>
  isWaiting(item) && item.appliedOn ? Math.max(0, -daysFromToday(item.appliedOn)) : undefined

/** Silence is worked out from the date, so a late answer needs no undoing. */
export const isNoReply = (item: Application) => (daysWaiting(item) ?? 0) >= settings.noReplyDays

/**
 * Days between sending and the first reply. The reply date is never typed in:
 * it is the moment the status first moved past "Applied".
 */
export function daysToReply(item: Application): number | undefined {
  if (!item.appliedOn || item.status === 'saved' || isWaiting(item)) return undefined
  const changes = item.events.filter((event) => event.type === 'status')
  // Going back to "Applied" undoes an earlier reply, for example after a misclick.
  const start = changes.findLastIndex((event) => event.to === 'applied' || event.to === 'saved')
  const reply = changes[start + 1]
  if (!reply) return undefined
  return Math.max(0, daysFromToday(toDateKey(new Date(reply.at))) - daysFromToday(item.appliedOn))
}

export function median(values: number[]): number | undefined {
  if (!values.length) return undefined
  const sorted = [...values].sort((a, b) => a - b)
  const middle = Math.floor(sorted.length / 2)
  return Math.round(sorted.length % 2 ? sorted[middle] : (sorted[middle - 1] + sorted[middle]) / 2)
}

export const formatDays = (days: number) => `${days} ${days === 1 ? 'day' : 'days'}`
