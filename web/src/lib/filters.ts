import { createMemo, createSignal } from 'solid-js'
import { isNoReply } from './replies'
import { state } from './store'
import type { Application } from './types'

const isClosed = (item: Application) => item.status === 'rejected' || isNoReply(item)

export const VIEWS = {
  active: { label: 'Active', match: (item: Application) => !isClosed(item) },
  closed: { label: 'Closed', match: isClosed },
  all: { label: 'All', match: () => true },
} satisfies Record<string, { label: string; match: (item: Application) => boolean }>

export type View = keyof typeof VIEWS

export const [query, setQuery] = createSignal('')
export const [view, setView] = createSignal<View>('active')

export function clearFilters() {
  setQuery('')
  setView('active')
}

/** Call inside a component: the memo belongs to its owner. */
export const createSearch = () =>
  createMemo(() => {
    const words = query().toLowerCase().split(/\s+/).filter(Boolean)
    return state.items.filter((item) => {
      const text = `${item.company} ${item.position} ${item.location} ${item.source} ${item.notes}`.toLowerCase()
      return words.every((word) => text.includes(word))
    })
  })
