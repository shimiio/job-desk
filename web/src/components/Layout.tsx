import { A, useLocation, useNavigate, type RouteSectionProps } from '@solidjs/router'
import Briefcase from 'lucide-solid/icons/briefcase'
import ChartPie from 'lucide-solid/icons/chart-pie'
import Columns3 from 'lucide-solid/icons/columns-3'
import Compass from 'lucide-solid/icons/compass'
import Mail from 'lucide-solid/icons/mail'
import Settings from 'lucide-solid/icons/settings'
import Undo2 from 'lucide-solid/icons/undo-2'
import { createRenderEffect, For, onCleanup, onMount, Show } from 'solid-js'
import { Dynamic } from 'solid-js/web'
import { handleHotkey, helpOpen, setHelpOpen } from '../lib/hotkeys'
import { settings } from '../lib/settings'
import { error, find, scheduling, setError, setScheduling, state, undo, undoable } from '../lib/store'
import { HotkeyHelp } from './HotkeyHelp'
import { safeUrl } from '../lib/text'
import { SchedulePrompt } from './SchedulePrompt'

export function Layout(props: RouteSectionProps) {
  const location = useLocation()
  const navigate = useNavigate()
  const onKeyDown = (event: KeyboardEvent) => handleHotkey(event, location.pathname, navigate)
  createRenderEffect(() => (document.documentElement.dataset.look = settings.look))
  onMount(() => window.addEventListener('keydown', onKeyDown))
  onCleanup(() => window.removeEventListener('keydown', onKeyDown))
  const links = () => [
    { href: '/', label: 'Jobs', icon: Briefcase },
    ...(settings.showBoard ? [{ href: '/board', label: 'Board', icon: Columns3 }] : []),
    { href: '/stats', label: 'Stats', icon: ChartPie },
    { href: '/portals', label: 'Portals', icon: Compass },
  ]
  const width = () => {
    if (location.pathname === '/board') return 'max-w-[1400px]'
    return location.pathname.startsWith('/applications/') ? 'max-w-5xl' : 'max-w-3xl'
  }

  return (
    <>
      <div class="backdrop" classList={{ still: !settings.motion }} aria-hidden="true">
        <i />
        <i />
        <i />
      </div>
      <div class="mx-auto flex min-h-dvh flex-col px-3 pb-8 sm:px-6" classList={{ [width()]: true }}>
        <nav aria-label="Main" class="flex items-center justify-center py-3 sm:gap-1 sm:py-5">
          <For each={links()}>
            {(link) => (
              <A
                href={link.href}
                end
                class="flex min-h-11 items-center gap-2 rounded-full px-2.5 font-medium transition-colors sm:px-4"
                activeClass="bg-glass text-ink"
                inactiveClass="text-muted hover:text-ink"
              >
                <Dynamic component={link.icon} size={18} aria-hidden="true" />
                {link.label}
              </A>
            )}
          </For>
          <Show when={safeUrl(settings.mailUrl)}>
            {(url) => (
              <a href={url()} target="_blank" rel="noopener noreferrer" class="icon-btn rounded-full" title="Mail (M)" aria-label="Mail">
                <Mail size={18} />
              </a>
            )}
          </Show>
          <A href="/settings" class="icon-btn rounded-full" activeClass="bg-glass text-ink" title="Settings" aria-label="Settings">
            <Settings size={18} />
          </A>
        </nav>

        <Show when={error()}>
          <div role="alert" class="mb-3 flex items-center justify-between gap-4 rounded-2xl bg-danger px-4 py-1 text-page">
            <span>{error()}</span>
            <button type="button" class="min-h-11 px-2 font-semibold underline" onClick={() => setError('')}>Dismiss</button>
          </div>
        </Show>

        <main class="glass min-w-0 p-4 sm:p-7">
          <Show when={state.ready} fallback={<p class="text-muted">Loading…</p>}>
            {props.children}
          </Show>
        </main>
      </div>

      <div role="status" class="pointer-events-none fixed inset-x-0 bottom-5 z-20 flex justify-center px-4">
        <Show when={undoable()}>
          {(entry) => (
            <div class="pointer-events-auto flex items-center gap-3 rounded-2xl bg-ink py-1 pr-2 pl-5 text-page shadow-lg">
              {entry().company} moved to Closed
              <button type="button" class="flex min-h-11 items-center gap-2 rounded-xl px-3 font-semibold hover:underline" onClick={undo}>
                <Undo2 size={18} aria-hidden="true" /> Undo
              </button>
            </div>
          )}
        </Show>
      </div>

      <Show when={helpOpen()}>
        <HotkeyHelp onClose={() => setHelpOpen(false)} />
      </Show>

      <Show when={find(scheduling())} keyed>
        {(application) => <SchedulePrompt application={application} onClose={() => setScheduling('')} />}
      </Show>
    </>
  )
}
