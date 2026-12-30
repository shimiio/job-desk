import { A } from '@solidjs/router'
import X from 'lucide-solid/icons/x'
import { createMemo, For, Show } from 'solid-js'
import { ComingUp } from '../components/ComingUp'
import { Monogram } from '../components/Icon'
import { QuickAdd } from '../components/QuickAdd'
import { SearchField } from '../components/SearchField'
import { StatusSelect } from '../components/Status'
import { formatDate, parseDateKey } from '../lib/dates'
import { createSearch, setView, view, VIEWS, type View } from '../lib/filters'
import { isWaiting } from '../lib/replies'
import { settings } from '../lib/settings'
import { setStatus, state } from '../lib/store'
import type { Application } from '../lib/types'

const NOT_SENT = 'Not sent yet'

const monthOf = (item: Application) => {
  if (!item.appliedOn) return NOT_SENT
  const date = parseDateKey(item.appliedOn)
  const sameYear = date.getFullYear() === new Date().getFullYear()
  return date.toLocaleDateString('en-GB', { month: 'long', year: sameYear ? undefined : 'numeric' })
}

export function JobsPage() {
  const found = createSearch()
  const count = (key: View) => found().filter(VIEWS[key].match).length
  const groups = createMemo(() => {
    const items = found()
      .filter(VIEWS[view()].match)
      .sort((a, b) => b.appliedOn.localeCompare(a.appliedOn) || b.createdAt.localeCompare(a.createdAt))
    return Map.groupBy(items, monthOf)
  })
  // Counted across all views: a rejected application was still sent that month.
  const totals = createMemo(() => Map.groupBy(found(), monthOf))
  const total = (label: string) => {
    const count = totals().get(label)?.length ?? 0
    return label === NOT_SENT ? String(count) : `${count} sent`
  }

  return (
    <>
      <h1 class="sr-only">Jobs</h1>
      <QuickAdd />
      <ComingUp />

      <div class="mt-5 flex flex-wrap items-center justify-between gap-2">
        <div role="group" aria-label="Show" class="flex gap-1">
          <For each={Object.keys(VIEWS) as View[]}>
            {(key) => (
              <button
                type="button"
                aria-pressed={view() === key}
                class="min-h-11 rounded-xl px-3 font-medium transition-colors"
                classList={{ 'bg-tint text-ink': view() === key, 'text-muted hover:text-ink': view() !== key }}
                onClick={() => setView(key)}
              >
                {VIEWS[key].label} <span class="font-normal text-muted tabular-nums">{count(key)}</span>
              </button>
            )}
          </For>
        </div>
        <SearchField />
      </div>

      {/* Iterates over labels, not group objects: rows then survive updates and keep keyboard focus. */}
      <For each={[...groups().keys()]} fallback={
        <p class="px-3 pt-8 pb-4 text-muted">
          {state.items.length ? 'Nothing here right now.' : 'Add your first application in the line above.'}
        </p>
      }>
        {(label) => (
          <section aria-label={label}>
            <h2 class="mt-5 mb-1 px-3 text-sm font-medium text-muted">
              {label} <span class="ml-1 font-normal tabular-nums">{total(label)}</span>
            </h2>
            <ul>
              <For each={groups().get(label)}>{(item) => <Row application={item} />}</For>
            </ul>
          </section>
        )}
      </For>
    </>
  )
}

function Row(props: { application: Application }) {
  const item = () => props.application
  // The usual place says nothing new, so only exceptions are shown.
  const elsewhere = () => {
    const usual = settings.location.toLowerCase()
    const here = item().location.toLowerCase()
    const place = here && !usual.startsWith(here) && !here.startsWith(usual) ? item().location : ''
    const format = item().workFormat !== settings.workFormat ? item().workFormat.toLowerCase() : ''
    return [place, format].filter(Boolean).join(', ')
  }

  return (
    <li class="job-row group relative flex items-center gap-3 rounded-xl px-3 py-1.5 transition-colors hover:bg-tint">
      <Monogram name={item().company} />
      <div class="min-w-0 flex-1 leading-snug" title={item().appliedOn ? `Applied on ${formatDate(item().appliedOn)}` : undefined}>
        {/* The link covers the whole row; the status control sits above it. */}
        <A href={`/applications/${item().id}`} data-row={item().id} class="font-semibold break-words outline-offset-4 after:absolute after:inset-0 after:rounded-xl focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:outline-link">{item().company}</A>
        <p class="break-words text-muted">
          {item().position}
          <Show when={elsewhere()}><span class="text-sm max-sm:hidden"> · {elsewhere()}</span></Show>
        </p>
      </div>
      <Show when={isWaiting(item())}>
        <button
          type="button"
          class="icon-btn relative z-10 opacity-0 group-hover:opacity-100 focus-visible:opacity-100 [@media(hover:none)]:hidden"
          title="Rejected"
          aria-label={`Mark ${item().company} as rejected`}
          onClick={() => setStatus(item().id, 'rejected')}
        >
          <X size={18} />
        </button>
      </Show>
      <StatusSelect application={item()} showDays />
    </li>
  )
}

