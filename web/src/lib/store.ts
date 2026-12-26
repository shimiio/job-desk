import { createSignal } from 'solid-js'
import { createStore, produce, reconcile, unwrap } from 'solid-js/store'
import { today } from './dates'
import { repository } from './repository'
import { STATUS_LABEL, type Application, type Draft, type HistoryEvent, type Status } from './types'

const [state, setState] = createStore<{ items: Application[]; ready: boolean }>({ items: [], ready: false })
const [error, setError] = createSignal('')

export { state, error, setError }

export async function load() {
  try {
    setState({ items: await repository.list(), ready: true })
  } catch {
    setError('Could not load your applications. Reload the page to try again.')
  }
}

export const find = (id: string) => state.items.find((item) => item.id === id)

const makeEvent = (type: HistoryEvent['type'], text: string, to?: Status): HistoryEvent => ({
  id: crypto.randomUUID(),
  at: new Date().toISOString(),
  type,
  text,
  to,
})

async function persist(id: string) {
  const item = find(id)
  if (!item) return
  try {
    await repository.save(structuredClone(unwrap(item)))
    setError('')
  } catch {
    setError('Your last change was not saved. Browser storage may be full or blocked.')
  }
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
  const id = crypto.randomUUID()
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
    await repository.remove(id)
    setState('items', (items) => items.filter((item) => item.id !== id))
  } catch {
    setError('Could not delete this application.')
  }
}

export async function replaceAll(items: Application[]) {
  try {
    await repository.replaceAll(items)
    setState('items', items)
  } catch {
    setError('Could not replace your data.')
  }
}
