import { A } from '@solidjs/router'
import { createSignal, For, Show } from 'solid-js'
import { SearchField } from '../components/SearchField'
import { LookIcon, lookColor } from '../components/Icon'
import { daysFromToday, formatRelative } from '../lib/dates'
import { createSearch } from '../lib/filters'
import { setStatus } from '../lib/store'
import { STATUS_LABEL, STATUSES, type Application, type Status } from '../lib/types'

export function BoardPage() {
  const filtered = createSearch()
  const [dragged, setDragged] = createSignal('')
  const [target, setTarget] = createSignal<Status | ''>('')

  function drop(event: DragEvent, status: Status) {
    event.preventDefault()
    if (dragged()) setStatus(dragged(), status)
    setDragged('')
    setTarget('')
  }

  return (
    <>
      <div class="mb-5 flex flex-wrap items-center justify-between gap-3">
        <h1 class="text-3xl font-semibold">Board</h1>
        <SearchField />
      </div>
      <div class="-mx-4 flex min-h-[60vh] flex-1 snap-x scroll-px-4 gap-3 overflow-x-auto px-4 pb-1 sm:-mx-7 sm:scroll-px-7 sm:px-7">
        <For each={STATUSES}>
          {(status) => {
            const items = () => filtered().filter((item) => item.status === status)
            return (
              <section
                aria-label={STATUS_LABEL[status]}
                class="flex w-[78vw] shrink-0 snap-start flex-col rounded-2xl bg-panel p-2.5 sm:w-60 xl:w-auto xl:min-w-0 xl:flex-1"
                style={{ 'box-shadow': target() === status ? `inset 0 0 0 2px ${lookColor(status)}` : undefined }}
                onDragOver={(e) => {
                  if (!dragged()) return
                  e.preventDefault()
                  setTarget(status)
                }}
                onDragLeave={(e) => {
                  if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setTarget('')
                }}
                onDrop={(e) => drop(e, status)}
              >
                <h2 class="flex items-center gap-2 px-1.5 pt-1 pb-3 font-semibold">
                  <LookIcon look={status} />
                  {STATUS_LABEL[status]}
                  <span class="ml-auto font-normal text-muted">{items().length}</span>
                </h2>
                <div class="flex flex-col gap-2">
                  <For each={items()} fallback={<p class="px-1.5 py-3 text-sm text-muted">No applications</p>}>
                    {(item) => (
                      <Card
                        application={item}
                        dragging={dragged() === item.id}
                        onDragStart={() => setDragged(item.id)}
                        onDragEnd={() => {
                          setDragged('')
                          setTarget('')
                        }}
                      />
                    )}
                  </For>
                </div>
              </section>
            )
          }}
        </For>
      </div>
    </>
  )
}

function Card(props: { application: Application; dragging: boolean; onDragStart: () => void; onDragEnd: () => void }) {
  return (
    <article
      draggable="true"
      onDragStart={(e) => {
        e.dataTransfer?.setData('text/plain', props.application.company)
        if (e.dataTransfer) e.dataTransfer.effectAllowed = 'move'
        props.onDragStart()
      }}
      onDragEnd={() => props.onDragEnd()}
      class="relative cursor-grab rounded-lg border border-line bg-raised p-3 transition-colors hover:border-muted"
      classList={{ 'opacity-40': props.dragging }}
    >
      <h3 class="font-semibold leading-snug break-words">
        {/* The link covers the whole card; dragging is handled by the card itself. */}
        <A href={`/applications/${props.application.id}`} draggable={false} class="after:absolute after:inset-0">
          {props.application.position || props.application.company}
        </A>
      </h3>
      <p class="mt-0.5 break-words">{props.application.company}</p>
      <p class="mt-2 text-sm text-muted">
        {[props.application.workFormat, props.application.location].filter(Boolean).join(' · ')}
        <Show when={props.application.salary}>
          {' · '}
          <span class="whitespace-nowrap">{props.application.salary}</span>
        </Show>
      </p>
      <Show when={props.application.nextStep}>
        <p class="mt-2.5 border-t border-line pt-2.5 text-sm leading-snug">
          {props.application.nextStep}
          <Show when={props.application.nextStepOn}>
            <span
              class="block font-semibold"
              classList={{ 'text-danger': daysFromToday(props.application.nextStepOn) < 0 }}
            >
              {formatRelative(props.application.nextStepOn)} {props.application.nextStepTime}
            </span>
          </Show>
        </p>
      </Show>
    </article>
  )
}
