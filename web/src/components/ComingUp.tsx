import { A } from '@solidjs/router'
import CalendarDays from 'lucide-solid/icons/calendar-days'
import Check from 'lucide-solid/icons/check'
import { createMemo, createSignal, For, Show } from 'solid-js'
import { daysFromToday, formatRelative } from '../lib/dates'
import { completeNextStep, state } from '../lib/store'

/** The nearest dated step in one line; the rest on request. Takes no space while there are none. */
export function ComingUp() {
  const [expanded, setExpanded] = createSignal(false)
  const steps = createMemo(() =>
    state.items
      .filter((item) => item.nextStepOn && item.status !== 'rejected')
      .sort((a, b) => `${a.nextStepOn} ${a.nextStepTime}`.localeCompare(`${b.nextStepOn} ${b.nextStepTime}`)),
  )
  return (
    <Show when={steps().length}>
      <section aria-label="Coming up" class="mt-4 rounded-2xl bg-warm px-4 py-1.5">
        <ul>
          <For each={expanded() ? steps() : steps().slice(0, 1)}>
            {(item) => (
              <li class="flex items-center gap-3">
                <CalendarDays size={18} aria-hidden="true" class="shrink-0 text-interview" />
                <p class="min-w-0 flex-1 py-1.5 leading-snug">
                  <span class="font-semibold" classList={{ 'text-danger': daysFromToday(item.nextStepOn) < 0 }}>
                    {formatRelative(item.nextStepOn)} {item.nextStepTime}
                  </span>{' '}
                  <A href={`/applications/${item.id}`} class="hover:underline">{item.nextStep || 'Next step'}</A>
                  <span class="text-muted">, {item.company}</span>
                </p>
                <button type="button" class="icon-btn" title="Done" aria-label={`Mark done: ${item.nextStep || 'Next step'}, ${item.company}`} onClick={() => void completeNextStep(item.id)}>
                  <Check size={18} />
                </button>
              </li>
            )}
          </For>
        </ul>
        <Show when={steps().length > 1}>
          <button type="button" class="min-h-9 pl-[30px] text-sm text-muted hover:text-ink" aria-expanded={expanded()} onClick={() => setExpanded(!expanded())}>
            {expanded() ? 'Show less' : `${steps().length - 1} more`}
          </button>
        </Show>
      </section>
    </Show>
  )
}
