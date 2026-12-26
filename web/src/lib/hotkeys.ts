import type { Navigator } from '@solidjs/router'
import { createSignal } from 'solid-js'
import { isWaiting } from './replies'
import { settings } from './settings'
import { find, setStatus, undo } from './store'
import { safeUrl } from './text'

export const HOTKEYS: { keys: string[]; label: string }[] = [
  { keys: ['N'], label: 'New application' },
  { keys: ['S'], label: 'Search' },
  { keys: ['M'], label: 'Open mail' },
  { keys: ['1'], label: 'Jobs' },
  { keys: ['2'], label: 'Stats' },
  { keys: ['3'], label: 'Portals' },
  { keys: ['4'], label: 'Settings' },
  { keys: ['5'], label: 'Board, if it is on' },
  { keys: ['↑', '↓'], label: 'Move through the list' },
  { keys: ['Enter'], label: 'Open the selected job' },
  { keys: ['R'], label: 'Mark the selected job as rejected' },
  { keys: ['Z'], label: 'Undo the rejection' },
  { keys: ['Esc'], label: 'Leave the field, or go back to the list' },
  { keys: ['?'], label: 'Show this list' },
]

export const [helpOpen, setHelpOpen] = createSignal(false)

const PAGES: Record<string, string> = { 1: '/', 2: '/stats', 3: '/portals', 4: '/settings' }

/** The Latin letter for a key press. Falls back to the key position on layouts such as Cyrillic. */
function letterOf(event: KeyboardEvent): string {
  if (/^[\x21-\x7e]$/.test(event.key)) return event.key.toLowerCase()
  return event.code.startsWith('Key') ? event.code.slice(3).toLowerCase() : event.key
}

/** The target page may still be rendering, so wait a few frames for the field. */
function focusSoon(id: string, frames = 30) {
  const element = document.getElementById(id)
  if (element) element.focus()
  else if (frames) requestAnimationFrame(() => focusSoon(id, frames - 1))
}

const rows = () => [...document.querySelectorAll<HTMLElement>('[data-row]')]

function moveSelection(step: 1 | -1) {
  const all = rows()
  const current = all.indexOf(document.activeElement as HTMLElement)
  const next = current === -1 ? 0 : Math.min(all.length - 1, Math.max(0, current + step))
  all[next]?.focus()
}

function rejectSelected() {
  const all = rows()
  const index = all.indexOf(document.activeElement as HTMLElement)
  const item = find(all[index]?.dataset.row ?? '')
  if (!item || !isWaiting(item)) return
  setStatus(item.id, 'rejected')
  // The row may have left the list; keep the selection in the same place.
  requestAnimationFrame(() => {
    const left = rows()
    left[Math.min(index, left.length - 1)]?.focus()
  })
}

export function handleHotkey(event: KeyboardEvent, path: string, navigate: Navigator) {
  if (event.ctrlKey || event.metaKey || event.altKey || event.isComposing || document.querySelector('dialog[open]')) return
  const target = event.target as HTMLElement
  const key = letterOf(event)

  if (target.matches('input, textarea, select')) {
    if (key === 'Escape' && target.matches('#quick-add, #search')) target.blur()
    return
  }

  const goTo = (page: string) => {
    if (path !== page) navigate(page)
  }
  const mail = safeUrl(settings.mailUrl)
  const actions: Record<string, (() => void) | undefined> = {
    n: () => (goTo('/'), focusSoon('quick-add')),
    s: () => (path === '/board' || goTo('/'), focusSoon('search')),
    5: settings.showBoard ? () => goTo('/board') : undefined,
    ArrowDown: path === '/' ? () => moveSelection(1) : undefined,
    ArrowUp: path === '/' ? () => moveSelection(-1) : undefined,
    m: mail ? () => window.open(mail, '_blank', 'noopener') : undefined,
    r: rejectSelected,
    z: undo,
    '?': () => setHelpOpen(true),
    Escape: path.startsWith('/applications/') ? () => goTo('/') : undefined,
  }
  const action = PAGES[key] ? () => goTo(PAGES[key]) : actions[key]
  if (!action) return
  event.preventDefault() // Otherwise the letter would be typed into the field that gets focus.
  action()
}
