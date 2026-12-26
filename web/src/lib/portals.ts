import { createStore, unwrap } from 'solid-js/store'

export interface Portal {
  id: string
  name: string
  /** Ideally a ready-made search, not just the front page */
  url: string
}

const STARTERS: [name: string, url: string][] = [
  ['karriere.at', 'https://www.karriere.at/jobs/softwareentwickler/wien'],
  ['LinkedIn', 'https://www.linkedin.com/jobs/search/?keywords=developer&location=Vienna%2C%20Austria'],
  ['devjobs.at', 'https://devjobs.at/jobs/search?q=developer&location=wien'],
  ['willhaben', 'https://www.willhaben.at/jobs/suche?keyword=developer&location=Wien'],
  ['StepStone', 'https://www.stepstone.at/jobs/software-developer/in-wien'],
  ['Indeed', 'https://at.indeed.com/jobs?q=developer&l=Wien'],
  ['AMS', 'https://jobs.ams.at/public/emps/'],
  ['Der Standard', 'https://jobs.derstandard.at/'],
  ['metaJob', 'https://www.metajob.at/developer/wien'],
  ['hokify', 'https://hokify.at/jobs'],
]

const KEY = 'job-desk:portals'

function read(): Portal[] {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(KEY) ?? 'null')
    if (Array.isArray(saved)) return saved as Portal[]
  } catch {
    // Fall through to the starter list.
  }
  return STARTERS.map(([name, url]) => ({ id: name, name, url }))
}

const [portals, setPortals] = createStore<Portal[]>(read())
export { portals }

const persist = () => localStorage.setItem(KEY, JSON.stringify(unwrap(portals)))

export function savePortal(portal: Portal) {
  const index = portals.findIndex((item) => item.id === portal.id)
  setPortals(index === -1 ? portals.length : index, portal)
  persist()
}

export function removePortal(id: string) {
  setPortals((items) => items.filter((item) => item.id !== id))
  persist()
}

export function replacePortals(items: Portal[]) {
  setPortals(items)
  persist()
}

/** "at.indeed.com" and "www.indeed.com" are the same portal. */
function site(url: string): string {
  try {
    return new URL(url).hostname.split('.').slice(-2).join('.')
  } catch {
    return ''
  }
}

/** The portal a posting link belongs to, so the source never has to be typed. */
export function sourceFromUrl(url: string): string {
  const host = site(url)
  return host ? (portals.find((portal) => site(portal.url) === host)?.name ?? '') : ''
}
