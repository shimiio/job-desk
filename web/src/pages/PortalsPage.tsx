import ArrowUpRight from 'lucide-solid/icons/arrow-up-right'
import Pencil from 'lucide-solid/icons/pencil'
import Plus from 'lucide-solid/icons/plus'
import { createSignal, For, onMount, Show } from 'solid-js'
import { Monogram } from '../components/Icon'
import { newId } from '../lib/id'
import { formatRelative } from '../lib/dates'
import { portals, removePortal, savePortal, sourceFromUrl, type Portal } from '../lib/portals'
import { state } from '../lib/store'
import { safeUrl } from '../lib/text'
import type { Application } from '../lib/types'

export const portalOf = (item: Application) => item.source || sourceFromUrl(item.url)

export function PortalsPage() {
  const [editing, setEditing] = createSignal<Portal>()
  const lastSent = (portal: Portal) =>
    state.items.filter((item) => item.appliedOn && portalOf(item) === portal.name).map((item) => item.appliedOn).sort().at(-1)

  return (
    <>
      <div class="flex items-center justify-between gap-3 px-1">
        <h1 class="text-2xl font-semibold">Where to look</h1>
        <button type="button" class="btn" onClick={() => setEditing({ id: newId(), name: '', url: '' })}>
          <Plus size={18} aria-hidden="true" /> Add portal
        </button>
      </div>
      <ul class="mt-5 grid gap-2 sm:grid-cols-2">
        <For each={portals} fallback={<li class="px-1 text-muted">No portals yet. Add a link to a search you use often.</li>}>
          {(portal) => (
            <li class="group relative flex items-center gap-3 rounded-2xl bg-tint p-3">
              <Monogram name={portal.name} />
              <div class="min-w-0 flex-1 leading-snug">
                <a href={safeUrl(portal.url)} target="_blank" rel="noopener noreferrer" class="font-semibold after:absolute after:inset-0 after:rounded-2xl">
                  {portal.name} <ArrowUpRight size={16} aria-hidden="true" class="inline text-muted" />
                </a>
                <p class="text-sm text-muted">{lastSent(portal) ? `Last applied: ${formatRelative(lastSent(portal)!).toLowerCase()}` : 'Not used yet'}</p>
              </div>
              <button type="button" class="icon-btn relative z-10" aria-label={`Edit ${portal.name}`} title="Edit" onClick={() => setEditing({ ...portal })}>
                <Pencil size={16} />
              </button>
            </li>
          )}
        </For>
      </ul>
      <Show when={editing()} keyed>
        {(portal) => <PortalForm portal={portal} onClose={() => setEditing(undefined)} />}
      </Show>
    </>
  )
}

function PortalForm(props: { portal: Portal; onClose: () => void }) {
  let dialog!: HTMLDialogElement
  const isNew = !props.portal.name
  const [name, setName] = createSignal(props.portal.name)
  const [url, setUrl] = createSignal(props.portal.url)
  onMount(() => dialog.showModal())

  return (
    <dialog ref={dialog} aria-labelledby="portal-title" onClose={() => props.onClose()} class="dialog w-[min(480px,calc(100vw-1.5rem))]">
      <form
        onSubmit={(e) => {
          e.preventDefault()
          savePortal({ id: props.portal.id, name: name().trim(), url: url().trim() })
          dialog.close()
        }}
      >
        <h2 id="portal-title" class="mb-4 text-2xl font-semibold">{isNew ? 'Add portal' : 'Edit portal'}</h2>
        <label class="label" for="portal-name">Name</label>
        <input id="portal-name" class="field" required pattern=".*\S.*" autofocus autocomplete="off" value={name()} onInput={(e) => setName(e.currentTarget.value)} />
        <label class="label mt-4" for="portal-url">Link</label>
        <input id="portal-url" class="field" type="url" required pattern="https?://.+" title="Start with http:// or https://" placeholder="https://" value={url()} onInput={(e) => setUrl(e.currentTarget.value)} />
        <p class="mt-1.5 text-sm text-muted">Run a search on the portal and copy its address, so it opens with your filters.</p>
        <div class="mt-5 flex flex-wrap justify-end gap-3">
          <Show when={!isNew}>
            <button type="button" class="btn btn-danger mr-auto" onClick={() => { removePortal(props.portal.id); dialog.close() }}>Remove</button>
          </Show>
          <button type="button" class="btn" onClick={() => dialog.close()}>Cancel</button>
          <button type="submit" class="btn btn-primary">{isNew ? 'Add portal' : 'Save changes'}</button>
        </div>
      </form>
    </dialog>
  )
}
