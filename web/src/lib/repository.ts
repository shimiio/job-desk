import type { Application } from './types'

/** The only place that talks to the API (api/Endpoints/ApplicationEndpoints.cs). */
export interface Repository {
  list(): Promise<Application[]>
  save(application: Application): Promise<void>
  remove(id: string): Promise<void>
  replaceAll(applications: Application[]): Promise<void>
}

const ADDRESS = '/api/applications'

/** Forms use an empty string for "not set", the API uses null. */
const OPTIONAL = ['sentIn', 'requires', 'appliedOn', 'nextStepOn', 'nextStepTime'] as const

const toApi = (item: Application) => ({
  ...item,
  ...Object.fromEntries(OPTIONAL.map((key) => [key, item[key] || null])),
})

const fromApi = (item: Application): Application => ({
  ...item,
  ...Object.fromEntries(OPTIONAL.map((key) => [key, item[key] ?? ''])),
  events: item.events.map((event) => ({ ...event, to: event.to ?? undefined })),
})

/** Sends a request and throws unless it succeeded: fetch itself only fails when there is no answer at all. */
async function send(method: string, address: string, body?: unknown): Promise<Response> {
  const response = await fetch(address, {
    method,
    headers: body === undefined ? undefined : { 'Content-Type': 'application/json' },
    body: body === undefined ? undefined : JSON.stringify(body),
  })
  if (!response.ok) throw new Error(`${method} ${address} failed with status ${response.status}`)
  return response
}

export const repository: Repository = {
  async list() {
    const response = await send('GET', ADDRESS)
    const items: Application[] = await response.json()
    return items.map(fromApi)
  },
  async save(application) {
    await send('PUT', `${ADDRESS}/${encodeURIComponent(application.id)}`, toApi(application))
  },
  async remove(id) {
    await send('DELETE', `${ADDRESS}/${encodeURIComponent(id)}`)
  },
  async replaceAll(applications) {
    await send('PUT', ADDRESS, applications.map(toApi))
  },
}
