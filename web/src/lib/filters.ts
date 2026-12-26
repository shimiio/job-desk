import { createMemo, createSignal } from 'solid-js'
import { isNoReply, isWaiting } from './replies'
import { state } from './store'
import type { Application } from './types'

export const VIEWS = {
  all: { label: 'All', match: () => true },
  waiting: { label: 'Waiting', match: (item: Application) => isWaiting(item) && !isNoReply(item) },
  rejected: { label: 'Rejected', match: (item: Application) => item.status === 'rejected' },
  noReply: { label: 'No reply', match: isNoReply },
} satisfies Record<string, { label: string; match: (item: Application) => boolean }>

export type View = keyof typeof VIEWS

export const [query, setQuery] = createSignal('')
export const [view, setView] = createSignal<View>('all')

export function clearFilters() {
  setQuery('')
  setView('all')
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
