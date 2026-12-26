import { A } from '@solidjs/router'
import { createMemo, createSignal, For, Show } from 'solid-js'
import { ComingUp } from '../components/ComingUp'
import { QuickAdd } from '../components/QuickAdd'
import { SearchField } from '../components/SearchField'
import { StatusSelect } from '../components/Status'
import { formatDate } from '../lib/dates'
import { createSearch, setView, view, VIEWS, type View } from '../lib/filters'
import { daysToReply, daysWaiting, formatDays, isNoReply, isWaiting, median } from '../lib/replies'
import { setStatus, state } from '../lib/store'
import { STATUSES, type Application } from '../lib/types'

type SortKey = 'company' | 'status' | 'appliedOn'

const COLUMNS: { label: string; key?: SortKey }[] = [
  { label: 'Application', key: 'company' },
  { label: 'Applied', key: 'appliedOn' },
  { label: 'Reply' },
  { label: 'Location' },
  { label: 'Status', key: 'status' },
]

export function ApplicationsPage() {
  const found = createSearch()
  const [sort, setSort] = createSignal<{ key: SortKey; direction: 1 | -1 }>({ key: 'appliedOn', direction: -1 })

  const rows = createMemo(() => {
    const { key, direction } = sort()
    const compare = (a: Application, b: Application) => {
      if (key === 'status') return (STATUSES.indexOf(a.status) - STATUSES.indexOf(b.status)) * direction
      // Empty dates go last in either direction.
      if (!a[key] || !b[key]) return Number(!a[key]) - Number(!b[key])
      return a[key].localeCompare(b[key]) * direction
    }
    return found()
      .filter(VIEWS[view()].match)
      .sort((a, b) => Number(isNoReply(a)) - Number(isNoReply(b)) || compare(a, b) || b.createdAt.localeCompare(a.createdAt))
  })

  const toggle = (key: SortKey) =>
    setSort((current) => ({ key, direction: current.key === key && current.direction === 1 ? -1 : 1 }))

  return (
    <>
      <QuickAdd />
      <ComingUp />
      <Stats />
      <div class="mb-4 flex flex-wrap items-center gap-3">
        <h1 class="mr-auto text-3xl font-semibold">Applications</h1>
        <div role="group" aria-label="Show" class="flex flex-wrap gap-1">
          <For each={Object.keys(VIEWS) as View[]}>
            {(key) => (
              <button
                type="button"
                aria-pressed={view() === key}
                class="min-h-11 rounded-lg px-3 font-medium"
                classList={{ 'bg-ink text-page': view() === key, 'text-muted hover:text-ink': view() !== key }}
                onClick={() => setView(key)}
              >
                {VIEWS[key].label}
              </button>
            )}
          </For>
        </div>
        <SearchField />
      </div>

      {/* On phones each row becomes a small card, so nothing scrolls sideways. */}
      <table class="w-full text-left max-md:block">
        <thead class="max-md:hidden">
          <tr class="border-b border-line text-sm text-muted">
            <For each={COLUMNS}>
              {(column) => (
                <th
                  scope="col"
                  class="py-1 pr-5 font-medium"
                  aria-sort={column.key && sort().key === column.key ? (sort().direction === 1 ? 'ascending' : 'descending') : undefined}
                >
                  <Show when={column.key} fallback={column.label}>
                    {(key) => (
                      <button type="button" class="min-h-11 font-medium hover:text-ink" onClick={() => toggle(key())}>
                        {column.label} {sort().key === key() ? (sort().direction === 1 ? '↑' : '↓') : ''}
                      </button>
                    )}
                  </Show>
                </th>
              )}
            </For>
          </tr>
        </thead>
        <tbody class="max-md:block">
          <For each={rows()}>
            {(item) => (
              <tr class="border-b border-line align-middle max-md:grid max-md:grid-cols-[minmax(0,1fr)_auto] max-md:gap-x-4 max-md:gap-y-2 max-md:py-4 md:*:py-2.5 md:*:pr-5">
                <td class="min-w-0 break-words">
                  <A href={`/applications/${item.id}`} class="font-semibold hover:underline" classList={{ 'text-muted': isNoReply(item) }}>{item.company}</A>
                  <div class="text-muted">{item.position}</div>
                </td>
                <td class="whitespace-nowrap max-md:text-right" classList={{ 'text-muted': isNoReply(item) }}>
                  {item.appliedOn ? formatDate(item.appliedOn) : '–'}
                </td>
                <td class="max-md:order-1 max-md:text-right"><Reply application={item} /></td>
                <td classList={{ 'text-muted': isNoReply(item) }}>
                  {item.location || '–'}
                  <div class="text-sm text-muted">{item.workFormat}</div>
                </td>
                <td class="max-md:order-2 max-md:col-span-2">
                  <div class="flex items-center gap-2">
                    <StatusSelect application={item} />
                    <Show when={isWaiting(item)}>
                      <button type="button" class="btn" aria-label={`Mark ${item.company} as rejected`} onClick={() => setStatus(item.id, 'rejected')}>
                        Rejected
                      </button>
                    </Show>
                  </div>
                </td>
              </tr>
            )}
          </For>
        </tbody>
      </table>
      <Show when={!rows().length}>
        <p class="py-8 text-muted">
          {state.items.length ? 'No applications match.' : 'Nothing here yet. Add your first application above.'}
        </p>
      </Show>
    </>
  )
}

function Reply(props: { application: Application }) {
  const text = () => {
    const waiting = daysWaiting(props.application)
    if (waiting !== undefined) return `${isNoReply(props.application) ? 'No reply for' : 'Waiting'} ${formatDays(waiting)}`
    const reply = daysToReply(props.application)
    return reply === undefined ? '–' : `After ${formatDays(reply)}`
  }
  return <span classList={{ 'text-muted': isWaiting(props.application) }}>{text()}</span>
}

function Stats() {
  const sent = createMemo(() => state.items.filter((item) => item.status !== 'saved'))
  const typical = createMemo(() => median(sent().map(daysToReply).filter((days) => days !== undefined)))
  const count = (key: View) => sent().filter(VIEWS[key].match).length
  const figures = () => [
    { label: 'Sent', value: sent().length },
    { label: 'Waiting', value: count('waiting') },
    { label: 'Rejected', value: count('rejected') },
    { label: 'No reply', value: count('noReply') },
    { label: 'Usual reply time', value: typical() === undefined ? '–' : formatDays(typical()!) },
  ]
  return (
    <dl aria-label="Statistics" class="mb-8 flex flex-wrap gap-x-10 gap-y-4 md:gap-x-12">
      <For each={figures()}>
        {(figure) => (
          <div class="flex flex-col-reverse">
            <dt class="text-muted">{figure.label}</dt>
            <dd class="text-3xl font-semibold tabular-nums">{figure.value}</dd>
          </div>
        )}
      </For>
    </dl>
  )
}
