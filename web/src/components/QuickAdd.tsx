import { useSearchParams } from '@solidjs/router'
import CornerDownLeft from 'lucide-solid/icons/corner-down-left'
import LinkIcon from 'lucide-solid/icons/link'
import Plus from 'lucide-solid/icons/plus'
import SlidersHorizontal from 'lucide-solid/icons/sliders-horizontal'
import { createMemo, createSignal, onMount, Show } from 'solid-js'
import { formatDate } from '../lib/dates'
import { newDraft } from '../lib/defaults'
import { clearFilters } from '../lib/filters'
import { sourceFromUrl } from '../lib/portals'
import { isLink, parseQuickText } from '../lib/quickText'
import { changeSettings, settings } from '../lib/settings'
import { create, state } from '../lib/store'
import { LANGUAGE_LABEL, STATUS_LABEL, type Draft } from '../lib/types'
import { ApplicationForm } from './ApplicationForm'

/** One line in, one application out. The browser button fills the line through the URL. */
export function QuickAdd() {
  let input!: HTMLInputElement
  const [params, setParams] = useSearchParams<{ company: string; position: string; url: string }>()
  const param = (key: 'company' | 'position' | 'url') => [params[key] ?? ''].flat()[0] ?? ''
  // A comma inside a company name would be read as the separator.
  const prefilled = [param('company').replaceAll(',', ''), param('position')]
  const [text, setText] = createSignal(prefilled.some(Boolean) ? prefilled.join(', ') : '')
  const [link, setLink] = createSignal(isLink(param('url')) ? param('url') : '')
  const [detailed, setDetailed] = createSignal(false)
  const [hint, setHint] = createSignal('')

  onMount(() => {
    if (!text() && !link()) return
    // Filled once: a reload must not bring the same posting back.
    setParams({ company: undefined, position: undefined, url: undefined }, { replace: true })
    input.focus()
    const cursor = prefilled[0] ? text().length : 0
    input.setSelectionRange(cursor, cursor)
  })

  const parsed = createMemo(() => {
    const result = parseQuickText(text())
    return { ...result, url: result.url || link().trim() }
  })
  const draft = (): Draft => ({ ...newDraft(), ...parsed(), source: sourceFromUrl(parsed().url) })

  const earlier = createMemo(() => {
    const name = parsed().company.toLowerCase()
    if (!name) return undefined
    return state.items
      .filter((item) => item.company.trim().toLowerCase() === name)
      .sort((a, b) => b.appliedOn.localeCompare(a.appliedOn))[0]
  })

  function add(value: Draft) {
    create(value)
    clearFilters() // Otherwise an active filter could hide the new row.
    setText('')
    setLink('')
    setHint('')
    input.focus()
  }

  function submit(event: SubmitEvent) {
    event.preventDefault()
    if (!parsed().company) setHint('Type the company first, then a comma and the position.')
    else if (parsed().url && !isLink(parsed().url)) setHint('The link should start with http:// or https://')
    else add(draft())
  }

  function paste(event: ClipboardEvent) {
    const pasted = event.clipboardData?.getData('text') ?? ''
    if (!isLink(pasted)) return
    event.preventDefault()
    setLink(pasted.trim())
  }

  const preview = () =>
    [parsed().position, sourceFromUrl(parsed().url), 'today', `in ${LANGUAGE_LABEL[settings.language]}`, settings.location, settings.workFormat.toLowerCase()].filter(Boolean).join(' · ')

  return (
    <form onSubmit={submit} aria-label="Quick add">
      <div class="flex flex-wrap items-center gap-x-1 rounded-2xl bg-tint pr-1.5 pl-4 focus-within:outline-2 focus-within:outline-link sm:flex-nowrap">
        <Plus size={20} aria-hidden="true" class="shrink-0 text-muted" />
        <input
          ref={input}
          id="quick-add"
          aria-label="Company, position"
          placeholder="Company, position"
          autocomplete="off"
          class="min-h-14 min-w-0 flex-1 bg-transparent px-2 text-lg outline-none placeholder:text-muted max-sm:basis-[calc(100%-1.75rem)]"
          value={text()}
          onInput={(e) => {
            setText(e.currentTarget.value)
            setHint('')
          }}
          onPaste={paste}
        />
        <kbd class="max-sm:hidden" title="Press N to jump here">N</kbd>
        <LinkIcon size={18} aria-hidden="true" class="shrink-0 text-muted sm:ml-2" />
        <input
          aria-label="Link"
          placeholder="Link"
          inputmode="url"
          autocomplete="off"
          class="min-h-12 min-w-0 flex-1 bg-transparent px-2 outline-none placeholder:text-muted sm:max-w-44"
          value={link()}
          onInput={(e) => {
            setLink(e.currentTarget.value)
            setHint('')
          }}
        />
        <button
          type="button"
          class="icon-btn text-sm font-semibold uppercase"
          aria-label={`Sent in ${LANGUAGE_LABEL[settings.language]}, press to switch`}
          title={`Sent in ${LANGUAGE_LABEL[settings.language]}`}
          onClick={() => changeSettings({ language: settings.language === 'de' ? 'en' : 'de' })}
        >
          {settings.language}
        </button>
        <button type="button" class="icon-btn" aria-label="Add with details" title="Add with details" onClick={() => setDetailed(true)}>
          <SlidersHorizontal size={18} />
        </button>
        <button type="submit" class="icon-btn text-link" aria-label="Add" title="Add (Enter)">
          <CornerDownLeft size={20} />
        </button>
      </div>

      <div class="mt-1.5 px-4 text-sm text-muted empty:hidden" aria-live="polite">
        <Show when={hint()} fallback={
          <Show when={parsed().company}>
            <Show when={earlier()} fallback={<span>{preview()}</span>}>
              {(item) => (
                <span class="font-medium text-ink">
                  {item().appliedOn ? `You applied here on ${formatDate(item().appliedOn)}` : 'You already saved this company'}
                  {item().position && `: ${item().position}`} ({STATUS_LABEL[item().status]})
                </span>
              )}
            </Show>
          </Show>
        }>
          <span class="font-medium text-ink">{hint()}</span>
        </Show>
      </div>

      <Show when={detailed()}>
        <ApplicationForm title="Add application" submitLabel="Add application" initial={draft()} onClose={() => setDetailed(false)} onSubmit={add} />
      </Show>
    </form>
  )
}
