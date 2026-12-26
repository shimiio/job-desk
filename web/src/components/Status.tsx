import { For } from 'solid-js'
import { setStatus } from '../lib/store'
import { STATUS_LABEL, STATUSES, type Application, type Status } from '../lib/types'

export const statusColor = (status: Status) => `var(--color-${status})`

export function StatusDot(props: { status: Status }) {
  return <span aria-hidden="true" class="size-2.5 shrink-0 rounded-full" style={{ background: statusColor(props.status) }} />
}

export function StatusSelect(props: { application: Application }) {
  return (
    <span class="inline-flex min-h-11 items-center gap-2 rounded-lg border border-line bg-raised pl-3">
      <StatusDot status={props.application.status} />
      <select
        aria-label={`Status of ${props.application.company}`}
        class="min-h-11 rounded-lg bg-raised pr-2 font-medium"
        onChange={(e) => setStatus(props.application.id, e.currentTarget.value as Status)}
      >
        <For each={STATUSES}>
          {(status) => <option value={status} selected={status === props.application.status}>{STATUS_LABEL[status]}</option>}
        </For>
      </select>
    </span>
  )
}
