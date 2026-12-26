import { demoApplications } from './demo'
import { STATUS_LABEL, STATUSES, type Application } from './types'

/** Storage boundary. Async on purpose: an HTTP client can replace the browser version as is. */
export interface Repository {
  list(): Promise<Application[]>
  save(application: Application): Promise<void>
  remove(id: string): Promise<void>
  replaceAll(applications: Application[]): Promise<void>
}

const KEY = 'job-desk:v1'

/** Early entries had no languages and recorded status changes only as text, such as "Saved → Applied". */
function upgrade(item: Application): Application {
  const events = item.events.map((event) =>
    event.type === 'status' && !event.to
      ? { ...event, to: STATUSES.find((status) => event.text.endsWith(`→ ${STATUS_LABEL[status]}`)) }
      : event,
  )
  return { ...item, sentIn: item.sentIn ?? '', requires: item.requires ?? '', events }
}

function read(): Application[] {
  const raw = localStorage.getItem(KEY)
  if (raw !== null) {
    try {
      const parsed: unknown = JSON.parse(raw)
      if (Array.isArray(parsed)) return (parsed as Application[]).map(upgrade)
    } catch {
      // Handled below together with unexpected shapes.
    }
    // Keep unreadable data recoverable instead of overwriting it.
    localStorage.setItem(`${KEY}:unreadable`, raw)
  }
  const demo = demoApplications()
  write(demo)
  return demo.map(upgrade)
}

const write = (items: Application[]) => localStorage.setItem(KEY, JSON.stringify(items))

export const repository: Repository = {
  async list() {
    return read()
  },
  async save(application) {
    const items = read()
    const index = items.findIndex((item) => item.id === application.id)
    if (index === -1) items.push(application)
    else items[index] = application
    write(items)
  },
  async remove(id) {
    write(read().filter((item) => item.id !== id))
  },
  async replaceAll(applications) {
    write(applications)
  },
}
