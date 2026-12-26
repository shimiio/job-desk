import { For } from 'solid-js'
import { daysWaiting, formatDays, isNoReply } from '../lib/replies'
import { setStatus } from '../lib/store'
import { STATUS_LABEL, STATUSES, type Application, type Status } from '../lib/types'
import { LookIcon, lookOf } from './Icon'

/** Reads as plain text with an icon; a native select lies invisibly on top. */
export function StatusSelect(props: { application: Application; showDays?: boolean }) {
  const text = () => {
    const days = daysWaiting(props.application)
    if (!props.showDays || days === undefined) return STATUS_LABEL[props.application.status]
    if (isNoReply(props.application)) return `Quiet, ${formatDays(days)}`
    return days === 0 ? 'Sent today' : formatDays(days)
  }
  return (
    <span class="relative z-10 inline-flex min-h-11 items-center gap-2 rounded-xl px-2.5 whitespace-nowrap transition-colors hover:bg-tint has-focus-visible:outline-2 has-focus-visible:outline-link">
      <LookIcon look={lookOf(props.application)} />
      {text()}
      <select
        aria-label={`Status of ${props.application.company}`}
        class="absolute inset-0 w-full opacity-0"
        onChange={(e) => setStatus(props.application.id, e.currentTarget.value as Status)}
      >
        <For each={STATUSES}>
          {(status) => <option value={status} selected={status === props.application.status}>{STATUS_LABEL[status]}</option>}
        </For>
      </select>
    </span>
  )
}
