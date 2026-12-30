import { createStore, unwrap } from 'solid-js/store'
import { LANGUAGES, WORK_FORMATS, type Language, type WorkFormat } from './types'

export const LOOKS = ['soft', 'strict'] as const
export type SiteLook = (typeof LOOKS)[number]

export interface Settings {
  /** Overall style of the site */
  look: SiteLook
  showBoard: boolean
  /** Slowly moving background */
  motion: boolean
  /** Prefilled in every new application */
  location: string
  workFormat: WorkFormat
  /** The language used last; the quick add line starts with it */
  language: Language
  /** After this many days without an answer an application counts as "No reply" */
  noReplyDays: number
  /** Opened by the envelope in the menu; empty hides it */
  mailUrl: string
}

const DEFAULTS: Settings = { look: 'soft', showBoard: false, motion: true, location: 'Vienna, Austria', workFormat: 'On-site', language: 'de', noReplyDays: 30, mailUrl: 'https://mail.google.com/' }
const KEY = 'job-desk:settings'

/** Keeps only known settings with usable values. */
export function cleanSettings(value: Partial<Settings>): Settings {
  return {
    look: LOOKS.find((look) => look === value.look) ?? DEFAULTS.look,
    showBoard: typeof value.showBoard === 'boolean' ? value.showBoard : DEFAULTS.showBoard,
    motion: typeof value.motion === 'boolean' ? value.motion : DEFAULTS.motion,
    location: typeof value.location === 'string' ? value.location : DEFAULTS.location,
    workFormat: WORK_FORMATS.find((format) => format === value.workFormat) ?? DEFAULTS.workFormat,
    language: LANGUAGES.find((language) => language === value.language) ?? DEFAULTS.language,
    noReplyDays: Number(value.noReplyDays) >= 1 ? Number(value.noReplyDays) : DEFAULTS.noReplyDays,
    mailUrl: typeof value.mailUrl === 'string' ? value.mailUrl : DEFAULTS.mailUrl,
  }
}

function read(): Settings {
  try {
    return cleanSettings(JSON.parse(localStorage.getItem(KEY) ?? '{}') ?? {})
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
