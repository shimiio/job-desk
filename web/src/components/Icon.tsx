import type { LucideIcon } from 'lucide-solid'
import Bookmark from 'lucide-solid/icons/bookmark'
import Gift from 'lucide-solid/icons/gift'
import Hourglass from 'lucide-solid/icons/hourglass'
import MessagesSquare from 'lucide-solid/icons/messages-square'
import Moon from 'lucide-solid/icons/moon'
import Phone from 'lucide-solid/icons/phone'
import X from 'lucide-solid/icons/x'
import { Dynamic } from 'solid-js/web'
import { isNoReply } from '../lib/replies'
import type { Application, Status } from '../lib/types'

/** What an application looks like: its status, or silence once it has waited too long. */
export type Look = Status | 'silent'

export const lookOf = (item: Application): Look => (isNoReply(item) ? 'silent' : item.status)
export const lookColor = (look: Look) => `var(--color-${look})`

const ICONS: Record<Look, LucideIcon> = {
  saved: Bookmark,
  applied: Hourglass,
  screening: Phone,
  interview: MessagesSquare,
  offer: Gift,
  rejected: X,
  silent: Moon,
}

export function LookIcon(props: { look: Look; size?: number; x?: number; y?: number }) {
  return (
    <Dynamic component={ICONS[props.look]} size={props.size ?? 18} x={props.x} y={props.y} color={lookColor(props.look)} aria-hidden="true" class="shrink-0" />
  )
}

/** A quiet anchor for the eye. One neutral tone, so that only statuses carry color. */
export function Monogram(props: { name: string }) {
  return <span aria-hidden="true" class="tile">{[...props.name.trim()][0]?.toUpperCase() ?? '?'}</span>
}
