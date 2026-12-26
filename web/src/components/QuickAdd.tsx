import { useSearchParams } from '@solidjs/router'
import { createMemo, createSignal, onMount, Show } from 'solid-js'
import { formatDate } from '../lib/dates'
import { newDraft } from '../lib/defaults'
import { clearFilters } from '../lib/filters'
import { settings } from '../lib/settings'
import { create, state } from '../lib/store'
import { STATUS_LABEL } from '../lib/types'

/** Two required fields; everything else comes from the defaults. The browser button fills them through the URL. */
export function QuickAdd() {
  let companyInput!: HTMLInputElement
  let submitButton!: HTMLButtonElement
  const [params, setParams] = useSearchParams<{ company: string; position: string; url: string }>()
  const initial = (key: 'company' | 'position' | 'url') => [params[key] ?? ''].flat()[0] ?? ''
  const [company, setCompany] = createSignal(initial('company'))
  const [position, setPosition] = createSignal(initial('position'))
  const [url, setUrl] = createSignal(initial('url'))

  onMount(() => {
    if (!url() && !position() && !company()) return
    // Filled once: a reload must not bring the same posting back.
    setParams({ company: undefined, position: undefined, url: undefined }, { replace: true })
    ;(company() ? submitButton : companyInput).focus()
  })

  const earlier = createMemo(() => {
    const name = company().trim().toLowerCase()
    if (!name) return undefined
    return state.items
      .filter((item) => item.company.trim().toLowerCase() === name)
      .sort((a, b) => b.appliedOn.localeCompare(a.appliedOn))[0]
  })

  function submit(event: SubmitEvent) {
    event.preventDefault()
    create({ ...newDraft(), company: company().trim(), position: position().trim(), url: url().trim() })
    clearFilters() // Otherwise an active filter could hide the new row.
    setCompany('')
    setPosition('')
    setUrl('')
    companyInput.focus()
  }

  return (
    <form onSubmit={submit} aria-label="Quick add" class="mb-8 rounded-2xl bg-panel p-4">
      <div class="grid gap-3 md:grid-cols-[1fr_1fr_1fr_auto]">
        <input ref={companyInput} class="field" aria-label="Company" placeholder="Company" required pattern=".*\S.*" autocomplete="off" value={company()} onInput={(e) => setCompany(e.currentTarget.value)} />
        <input class="field" aria-label="Position" placeholder="Position" required pattern=".*\S.*" autocomplete="off" value={position()} onInput={(e) => setPosition(e.currentTarget.value)} />
        <input class="field" aria-label="Link" placeholder="Link (optional)" type="url" pattern="https?://.+" title="Start with http:// or https://" value={url()} onInput={(e) => setUrl(e.currentTarget.value)} />
        <button ref={submitButton} type="submit" class="btn btn-primary">Add</button>
      </div>
      <p class="mt-2.5 text-sm" aria-live="polite">
        <Show
          when={earlier()}
          fallback={
            <span class="text-muted">
              Saved as applied today, {[settings.location, settings.workFormat.toLowerCase()].filter(Boolean).join(', ')}.
            </span>
          }
        >
          {(item) => (
            <span class="font-medium">
              {item().appliedOn ? `You applied here on ${formatDate(item().appliedOn)}` : 'You already saved this company'}: {item().position} ({STATUS_LABEL[item().status]}).
            </span>
          )}
        </Show>
      </p>
    </form>
  )
}
