import { useNavigate, useParams } from '@solidjs/router'
import { createSignal, For, Show } from 'solid-js'
import { ApplicationForm } from '../components/ApplicationForm'
import { StatusSelect } from '../components/Status'
import { daysFromToday, formatDate, formatRelative, toDateKey } from '../lib/dates'
import { sourceFromUrl } from '../lib/portals'
import { addNote, completeNextStep, find, remove, update } from '../lib/store'
import { renderMarkdown, safeUrl } from '../lib/text'
import { LANGUAGE_LABEL, REQUIREMENT_LABEL, type Application } from '../lib/types'
import { NotFoundPage } from './NotFoundPage'

export function DetailPage() {
  const params = useParams<{ id: string }>()
  // Keyed: drafts and open editors must not leak from one application to another.
  return (
    <Show when={find(params.id)} keyed fallback={<NotFoundPage />}>
      {(application) => <Detail application={application} />}
    </Show>
  )
}

function Detail(props: { application: Application }) {
  const navigate = useNavigate()
  const [editing, setEditing] = createSignal(false)
  const [confirming, setConfirming] = createSignal(false)
  const app = () => props.application

  const facts = () =>
    [
      ['Salary', app().salary],
      ['Location', app().location],
      ['Work format', app().workFormat],
      ['Source', app().source || sourceFromUrl(app().url)],
      ['Sent in', app().sentIn && LANGUAGE_LABEL[app().sentIn || 'de']],
      ['Requires', app().requires && REQUIREMENT_LABEL[app().requires || 'de']],
      ['Applied', app().appliedOn && formatDate(app().appliedOn)],
    ].filter(([, value]) => value)

  async function confirmRemove() {
    await remove(app().id)
    navigate('/')
  }

  return (
    <>
      <div class="flex flex-wrap items-start gap-x-6 gap-y-4">
        <div class="mr-auto min-w-0">
          <h1 class="text-3xl font-semibold leading-tight break-words">{app().position || app().company}</h1>
          <p class="mt-1 text-xl text-muted">{app().company}</p>
        </div>
        <div class="flex flex-wrap gap-2">
          <StatusSelect application={app()} />
          <Show when={safeUrl(app().url)}>
            {(url) => <a class="btn" href={url()} target="_blank" rel="noopener noreferrer">Open posting</a>}
          </Show>
          <button type="button" class="btn" onClick={() => setEditing(true)}>Edit</button>
          <Show when={confirming()} fallback={<button type="button" class="btn btn-danger" onClick={() => setConfirming(true)}>Delete</button>}>
            <button type="button" class="btn btn-danger" onClick={() => void confirmRemove()}>Delete for good</button>
            <button type="button" class="btn" onClick={() => setConfirming(false)}>Keep</button>
          </Show>
        </div>
      </div>

      <dl class="mt-6 flex flex-wrap gap-x-10 gap-y-3 rounded-2xl bg-tint px-5 py-4">
        <For each={facts()}>
          {([label, value]) => (
            <div>
              <dt class="text-sm text-muted">{label}</dt>
              <dd class="font-medium">{value}</dd>
            </div>
          )}
        </For>
      </dl>

      <div class="mt-8 grid gap-10 lg:grid-cols-[minmax(0,1fr)_320px] lg:gap-12">
        <div class="flex min-w-0 flex-col gap-10">
          <Notes application={app()} />
          <section>
            <h2 class="mb-3 text-xl font-semibold">Posting</h2>
            <Show when={app().description} fallback={<p class="text-muted">No copy saved. Paste the text with Edit before the posting disappears.</p>}>
              <p class="max-w-prose leading-relaxed break-words whitespace-pre-wrap">{app().description}</p>
            </Show>
          </section>
        </div>

        <aside class="flex min-w-0 flex-col gap-8">
          <section class="rounded-2xl bg-panel p-5">
            <h2 class="text-sm font-medium text-muted">Next step</h2>
            <Show
              when={app().nextStep || app().nextStepOn}
              fallback={<button type="button" class="btn mt-3" onClick={() => setEditing(true)}>Set next step</button>}
            >
              <p class="mt-1 text-xl font-semibold leading-snug">{app().nextStep || 'Next step'}</p>
              <Show when={app().nextStepOn}>
                <p class="mt-1" classList={{ 'font-semibold text-danger': daysFromToday(app().nextStepOn) < 0 }}>
                  {formatRelative(app().nextStepOn)} {app().nextStepTime}
                </p>
              </Show>
              <button type="button" class="btn mt-4" onClick={() => void completeNextStep(app().id)}>Done</button>
            </Show>
          </section>
          <History application={app()} />
        </aside>
      </div>

      <Show when={editing()}>
        <ApplicationForm
          title="Edit application"
          submitLabel="Save changes"
          initial={app()}
          onClose={() => setEditing(false)}
          onSubmit={(draft) => void update(app().id, draft)}
        />
      </Show>
    </>
  )
}

function Notes(props: { application: Application }) {
  const [draft, setDraft] = createSignal<string | null>(null)

  function save() {
    void update(props.application.id, { notes: draft() ?? '' })
    setDraft(null)
  }

  return (
    <section>
      <div class="mb-3 flex min-h-11 items-center justify-between gap-3">
        <h2 class="text-xl font-semibold">Notes</h2>
        <Show when={draft() === null}>
          <button type="button" class="btn" onClick={() => setDraft(props.application.notes)}>
            {props.application.notes ? 'Edit notes' : 'Write notes'}
          </button>
        </Show>
      </div>
      <Show
        when={draft() !== null}
        fallback={
          <Show when={props.application.notes} fallback={<p class="text-muted">Nothing written yet.</p>}>
            <div class="prose-notes max-w-prose" innerHTML={renderMarkdown(props.application.notes)} />
          </Show>
        }
      >
        <textarea
          aria-label="Notes in Markdown"
          class="field min-h-72 leading-relaxed"
          value={draft() ?? ''}
          ref={(element) => queueMicrotask(() => element.focus())}
          onInput={(e) => setDraft(e.currentTarget.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) save()
          }}
        />
        <div class="mt-3 flex flex-wrap items-center gap-3">
          <button type="button" class="btn btn-primary" onClick={save}>Save notes</button>
          <button type="button" class="btn" onClick={() => setDraft(null)}>Cancel</button>
          <span class="text-sm text-muted">Markdown works here. Ctrl+Enter saves.</span>
        </div>
      </Show>
    </section>
  )
}

function History(props: { application: Application }) {
  const [text, setText] = createSignal('')
  const events = () => [...props.application.events].sort((a, b) => b.at.localeCompare(a.at))

  function submit(event: SubmitEvent) {
    event.preventDefault()
    if (!text().trim()) return
    void addNote(props.application.id, text().trim())
    setText('')
  }

  return (
    <section>
      <h2 class="mb-3 text-xl font-semibold">History</h2>
      <form class="mb-3 flex gap-2" onSubmit={submit}>
        <input class="field" aria-label="What happened" placeholder="What happened?" value={text()} onInput={(e) => setText(e.currentTarget.value)} />
        <button type="submit" class="btn">Log</button>
      </form>
      <ol>
        <For each={events()}>
          {(event) => (
            <li class="grid grid-cols-[64px_minmax(0,1fr)] gap-3 py-2">
              <time class="text-muted" dateTime={event.at}>{formatDate(toDateKey(new Date(event.at)))}</time>
              <span class="break-words" classList={{ 'font-medium': event.type === 'status' }}>
                {event.type === 'done' ? `Done: ${event.text}` : event.text}
              </span>
            </li>
          )}
        </For>
      </ol>
    </section>
  )
}
