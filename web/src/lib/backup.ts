import { unwrap } from 'solid-js/store'
import { today } from './dates'
import { newId } from './id'
import { portals, replacePortals, type Portal } from './portals'
import { changeSettings, cleanSettings, settings } from './settings'
import { replaceAll, state } from './store'
import { LANGUAGES, REQUIREMENTS, STATUS_LABEL, STATUSES, WORK_FORMATS, type Application } from './types'

interface Backup {
  app: 'job-desk'
  version: 1
  applications: Application[]
  portals?: Portal[]
  settings?: object
}

export function downloadBackup() {
  const backup: Backup = {
    app: 'job-desk',
    version: 1,
    applications: unwrap(state.items),
    portals: unwrap(portals),
    settings: unwrap(settings),
  }
  const link = document.createElement('a')
  link.href = URL.createObjectURL(new Blob([JSON.stringify(backup, null, 2)], { type: 'application/json' }))
  link.download = `job-desk-${today()}.json`
  link.click()
  setTimeout(() => URL.revokeObjectURL(link.href), 1000)
}

const BLANK = {
  position: '', url: '', salary: '', location: '', source: '', appliedOn: '',
  nextStep: '', nextStepOn: '', nextStepTime: '', notes: '', description: '',
}

const isObject = (value: unknown): value is Record<string, unknown> => typeof value === 'object' && value !== null

/** Fills in what is missing, and refuses entries that make no sense. */
function readApplication(value: unknown): Application {
  if (!isObject(value) || typeof value.company !== 'string' || !value.company.trim()) throw new Error('An entry has no company.')
  const status = STATUSES.find((entry) => entry === value.status)
  if (!status) throw new Error(`${value.company} has an unknown status.`)
  const texts = Object.fromEntries(Object.keys(BLANK).map((key) => [key, typeof value[key] === 'string' ? value[key] : ''])) as typeof BLANK
  for (const date of [texts.appliedOn, texts.nextStepOn]) {
    if (date && !/^\d{4}-\d{2}-\d{2}$/.test(date)) throw new Error(`${value.company} has a date that is not YYYY-MM-DD.`)
  }
  const createdAt = typeof value.createdAt === 'string' && !Number.isNaN(Date.parse(value.createdAt)) ? value.createdAt : new Date().toISOString()
  const events = ((Array.isArray(value.events) ? value.events : []).filter(
    (event) => isObject(event) && typeof event.text === 'string' && typeof event.at === 'string' && !Number.isNaN(Date.parse(event.at)),
  ) as Application['events']).map((event) =>
    // Early backups recorded status changes only as text, such as "Saved → Applied".
    event.type === 'status' && !event.to
      ? { ...event, to: STATUSES.find((entry) => event.text.endsWith(`→ ${STATUS_LABEL[entry]}`)) }
      : event,
  )
  return {
    ...texts,
    id: typeof value.id === 'string' && value.id ? value.id : newId(),
    company: value.company,
    status,
    workFormat: WORK_FORMATS.find((entry) => entry === value.workFormat) ?? 'On-site',
    sentIn: LANGUAGES.find((entry) => entry === value.sentIn) ?? '',
    requires: REQUIREMENTS.find((entry) => entry === value.requires) ?? '',
    createdAt,
    events: events.length ? events : [{ id: newId(), at: createdAt, type: 'created', text: 'Added to Job Desk' }],
  }
}

/** Reads the whole file before anything is replaced, so a bad file changes nothing. */
export function readBackup(text: string): Backup {
  let data: unknown
  try {
    data = JSON.parse(text)
  } catch {
    throw new Error('This file is not a Job Desk backup.')
  }
  if (!isObject(data) || data.app !== 'job-desk' || !Array.isArray(data.applications)) throw new Error('This file is not a Job Desk backup.')
  const isPortal = (value: unknown): value is Portal =>
    isObject(value) && typeof value.id === 'string' && typeof value.name === 'string' && typeof value.url === 'string'
  return {
    app: 'job-desk',
    version: 1,
    applications: data.applications.map(readApplication),
    portals: Array.isArray(data.portals) ? data.portals.filter(isPortal) : undefined,
    settings: isObject(data.settings) ? data.settings : undefined,
  }
}

export async function restoreBackup(backup: Backup) {
  await replaceAll(backup.applications)
  if (backup.portals) replacePortals(backup.portals)
  if (backup.settings) changeSettings(cleanSettings(backup.settings))
}
