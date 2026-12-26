import { A, useNavigate, type RouteSectionProps } from '@solidjs/router'
import { createSignal, For, Show } from 'solid-js'
import { settings } from '../lib/settings'
import { create, error, find, scheduling, setError, setScheduling, state } from '../lib/store'
import { ApplicationForm } from './ApplicationForm'
import { SchedulePrompt } from './SchedulePrompt'

export function Layout(props: RouteSectionProps) {
  const [adding, setAdding] = createSignal(false)
  const navigate = useNavigate()
  const links = () => [
    { href: '/', label: 'Applications' },
    ...(settings.showBoard ? [{ href: '/board', label: 'Board' }] : []),
    { href: '/settings', label: 'Settings' },
  ]

  return (
    <div class="flex min-h-dvh flex-col">
      <header class="border-b border-line">
        <div class="mx-auto flex max-w-[1500px] flex-wrap items-center gap-x-6 gap-y-1 px-4 py-2 sm:px-6">
          <A href="/" class="flex min-h-11 items-center gap-2 text-lg font-semibold">
            <img src="/favicon.svg" alt="" class="size-7" />
            Job Desk
          </A>
          <nav aria-label="Main" class="order-last flex w-full gap-1 sm:order-none sm:w-auto">
            <For each={links()}>
              {(link) => (
                <A
                  href={link.href}
                  end
                  class="flex min-h-11 items-center rounded-lg px-3 font-medium"
                  activeClass="bg-panel text-ink"
                  inactiveClass="text-muted hover:text-ink"
                >
                  {link.label}
                </A>
              )}
            </For>
          </nav>
          <button type="button" class="btn btn-primary ml-auto" onClick={() => setAdding(true)}>
            Add with details
          </button>
        </div>
      </header>

      <Show when={error()}>
        <div role="alert" class="flex items-center justify-between gap-4 bg-danger px-4 py-2 text-page sm:px-6">
          <span>{error()}</span>
          <button type="button" class="min-h-11 px-2 font-semibold underline" onClick={() => setError('')}>
            Dismiss
          </button>
        </div>
      </Show>

      <main class="mx-auto flex w-full min-w-0 max-w-[1500px] flex-1 flex-col px-4 py-6 sm:px-6 sm:py-8">
        <Show when={state.ready} fallback={<p class="text-muted">Loading…</p>}>
          {props.children}
        </Show>
      </main>

      <Show when={find(scheduling())} keyed>
        {(application) => <SchedulePrompt application={application} onClose={() => setScheduling('')} />}
      </Show>

      <Show when={adding()}>
        <ApplicationForm
          title="Add application"
          submitLabel="Add application"
          onClose={() => setAdding(false)}
          onSubmit={(draft) => navigate(`/applications/${create(draft)}`)}
        />
      </Show>
    </div>
  )
}
