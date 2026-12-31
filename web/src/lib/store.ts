import { createSignal } from 'solid-js'
import { createStore, produce, reconcile, unwrap } from 'solid-js/store'
import { today } from './dates'
import { newId } from './id'
import { repository } from './repository'
import { STATUS_LABEL, type Application, type Draft, type HistoryEvent, type Status } from './types'

const [state, setState] = createStore<{ items: Application[]; ready: boolean }>({ items: [], ready: false })
const [error, setError] = createSignal('')

export { state, error, setError }

export async function load() {
  try {
    setState({ items: await repository.list(), ready: true })
  } catch {
    setError('Could not load your applications. Check that the server is running and reload the page.')
  }
}

export const find = (id: string) => state.items.find((item) => item.id === id)

const makeEvent = (type: HistoryEvent['type'], text: string, to?: Status): HistoryEvent => ({
  id: newId(),
  at: new Date().toISOString(),
  type,
  text,
  to,
})

let queue: Promise<unknown> = Promise.resolve()

/** Requests go out one by one: otherwise an older change could arrive last and win. */
function inOrder(task: () => Promise<void>): Promise<void> {
  const result = queue.then(task)
  queue = result.catch(() => {})
  return result
}

/** Applications the server does not have in their latest form. */
const unsaved = new Set<string>()

/** Saves the application, together with any that could not be saved before. */
function persist(id: string) {
  unsaved.add(id)
  return inOrder(async () => {
    const failed: string[] = []
    for (const next of [...unsaved]) {
      // Taken off first: a change made while this request runs must stay marked.
      unsaved.delete(next)
      const item = find(next)
      if (!item) continue
      try {
        await repository.save(structuredClone(unwrap(item)))
      } catch {
        failed.push(next)
      }
    }
    failed.forEach((next) => unsaved.add(next))
    setError(failed.length ? 'Not saved: the server did not accept the change. Keep this page open, it will be sent again with your next change.' : '')
  })
}

function change(id: string, recipe: (item: Application) => void) {
  setState('items', (item) => item.id === id, produce(recipe))
  return persist(id)
}

/** Every status change goes through here, so the history stays complete. */
function applyStatus(item: Application, status: Status) {
  if (item.status === status) return
  item.events.push(makeEvent('status', `${STATUS_LABEL[item.status]} → ${STATUS_LABEL[status]}`, status))
  item.status = status
  if (!item.appliedOn && status !== 'saved' && status !== 'rejected') item.appliedOn = today()
}

export function create(draft: Draft): string {
  const id = newId()
  const event = makeEvent('created', 'Added to Job Desk')
  // A saved posting has not been sent yet, whatever date the form suggested.
  const appliedOn = draft.status === 'saved' ? '' : draft.appliedOn
  setState('items', state.items.length, { ...draft, appliedOn, id, createdAt: event.at, events: [event] })
  void persist(id)
  return id
}

export const update = (id: string, patch: Partial<Draft>) =>
  change(id, (item) => {
    const { status, ...fields } = patch
    Object.assign(item, fields)
    if (status) applyStatus(item, status)
  })

const UNDO_MS = 8000
let undoTimer: ReturnType<typeof setTimeout> | undefined

/** The application as it was before it was marked rejected, while that can still be undone. */
const [undoable, setUndoable] = createSignal<Application>()
export { undoable }

function offerUndo(before: Application) {
  clearTimeout(undoTimer)
  setUndoable(before)
  undoTimer = setTimeout(() => setUndoable(undefined), UNDO_MS)
}

export function undo() {
  const before = undoable()
  if (!before) return
  clearTimeout(undoTimer)
  setUndoable(undefined)
  setState('items', (item) => item.id === before.id, reconcile(before))
  void persist(before.id)
}

/** The application whose call or interview date should be asked for, if any. */
export const [scheduling, setScheduling] = createSignal('')

export function setStatus(id: string, status: Status) {
  const item = find(id)
  if (!item || item.status === status) return
  if (status === 'rejected') offerUndo(structuredClone(unwrap(item)))
  void update(id, { status })
  if (status === 'screening' || status === 'interview') setScheduling(id)
}

export const addNote = (id: string, text: string) =>
  change(id, (item) => void item.events.push(makeEvent('note', text)))

export const completeNextStep = (id: string) =>
  change(id, (item) => {
    if (item.nextStep) item.events.push(makeEvent('done', item.nextStep))
    item.nextStep = ''
    item.nextStepOn = ''
    item.nextStepTime = ''
  })

export async function remove(id: string) {
  try {
    await inOrder(() => repository.remove(id))
    setState('items', (items) => items.filter((item) => item.id !== id))
  } catch {
    setError('Could not delete this application.')
  }
}

export async function replaceAll(items: Application[]) {
  try {
    await inOrder(() => repository.replaceAll(items))
    unsaved.clear()
    setState('items', items)
  } catch {
    setError('Could not replace your data. Nothing was changed.')
  }
}
