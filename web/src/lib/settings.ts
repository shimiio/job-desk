import { createStore, unwrap } from 'solid-js/store'
import { WORK_FORMATS, type WorkFormat } from './types'

export interface Settings {
  showBoard: boolean
  /** Slowly moving background */
  motion: boolean
  /** Prefilled in every new application */
  location: string
  workFormat: WorkFormat
  /** After this many days without an answer an application counts as "No reply" */
  noReplyDays: number
}

const DEFAULTS: Settings = { showBoard: false, motion: true, location: 'Vienna, Austria', workFormat: 'On-site', noReplyDays: 30 }
const KEY = 'job-desk:settings'

function read(): Settings {
  try {
    const saved = { ...DEFAULTS, ...JSON.parse(localStorage.getItem(KEY) ?? '{}') } as Settings
    if (!WORK_FORMATS.includes(saved.workFormat)) saved.workFormat = DEFAULTS.workFormat
    if (!(saved.noReplyDays >= 1)) saved.noReplyDays = DEFAULTS.noReplyDays
    return saved
  } catch {
    return { ...DEFAULTS }
  }
}

const [settings, setSettings] = createStore<Settings>(read())
export { settings }

export function changeSettings(patch: Partial<Settings>) {
  setSettings(patch)
  localStorage.setItem(KEY, JSON.stringify(unwrap(settings)))
}
