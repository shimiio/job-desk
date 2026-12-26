import { A } from '@solidjs/router'
import { createMemo, For, Show } from 'solid-js'
import { daysFromToday, formatRelative } from '../lib/dates'
import { completeNextStep, state } from '../lib/store'
import { StatusDot } from './Status'

/** Dated next steps. Takes no space at all while there are none. */
export function ComingUp() {
  const steps = createMemo(() =>
    state.items
      .filter((item) => item.nextStepOn && item.status !== 'rejected')
      .sort((a, b) => `${a.nextStepOn} ${a.nextStepTime}`.localeCompare(`${b.nextStepOn} ${b.nextStepTime}`)),
  )
  return (
    <Show when={steps().length}>
      <section class="mb-8" aria-labelledby="coming-up">
        <h2 id="coming-up" class="mb-2 text-xl font-semibold">Coming up</h2>
        <ul>
          <For each={steps()}>
            {(item) => (
              <li class="flex items-center gap-4 border-t border-line py-2.5">
                <div class="flex min-w-0 flex-1 flex-col md:flex-row md:items-center md:gap-4">
                  <span class="shrink-0 font-semibold md:w-44" classList={{ 'text-danger': daysFromToday(item.nextStepOn) < 0 }}>
                    {formatRelative(item.nextStepOn)} {item.nextStepTime}
                  </span>
                  <A href={`/applications/${item.id}`} class="font-medium hover:underline">{item.nextStep || 'Next step'}</A>
                  <span class="flex items-center gap-2 text-muted"><StatusDot status={item.status} />{item.company}</span>
                </div>
                <button type="button" class="btn" aria-label={`Mark done: ${item.nextStep || 'Next step'}, ${item.company}`} onClick={() => void completeNextStep(item.id)}>Done</button>
              </li>
            )}
          </For>
        </ul>
      </section>
    </Show>
  )
}
