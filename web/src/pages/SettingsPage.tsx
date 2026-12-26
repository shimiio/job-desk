import { createSignal, For, Show } from 'solid-js'
import { bookmarklet } from '../lib/bookmarklet'
import { demoApplications } from '../lib/demo'
import { changeSettings, settings } from '../lib/settings'
import { replaceAll } from '../lib/store'
import { WORK_FORMATS, type WorkFormat } from '../lib/types'

export function SettingsPage() {
  const [confirming, setConfirming] = createSignal<'demo' | 'empty'>()

  return (
    <div class="max-w-xl">
      <h1 class="text-3xl font-semibold">Settings</h1>
      <p class="mt-1 text-muted">Changes are saved right away.</p>

      <h2 class="mt-8 mb-3 text-xl font-semibold">New applications</h2>
      <div class="grid gap-4 sm:grid-cols-2">
        <div>
          <label class="label" for="default-location">Location</label>
          <input id="default-location" class="field" value={settings.location} onInput={(e) => changeSettings({ location: e.currentTarget.value })} />
        </div>
        <div>
          <label class="label" for="default-format">Work format</label>
          <select id="default-format" class="field" onChange={(e) => changeSettings({ workFormat: e.currentTarget.value as WorkFormat })}>
            <For each={WORK_FORMATS}>{(value) => <option selected={value === settings.workFormat}>{value}</option>}</For>
          </select>
        </div>
      </div>

      <h2 class="mt-8 mb-3 text-xl font-semibold">View</h2>
      <label class="flex min-h-11 items-center gap-3">
        <input type="checkbox" class="size-5 accent-brand" checked={settings.showBoard} onChange={(e) => changeSettings({ showBoard: e.currentTarget.checked })} />
        Show the board
      </label>
      <label class="flex min-h-11 items-center gap-3">
        <input type="checkbox" class="size-5 accent-brand" checked={settings.motion} onChange={(e) => changeSettings({ motion: e.currentTarget.checked })} />
        Moving background
      </label>
      <label class="mt-2 flex min-h-11 flex-wrap items-center gap-3">
        Count as “No reply” after
        <input
          type="number"
          min="1"
          max="365"
          aria-label="Days until no reply"
          class="field w-24"
          value={settings.noReplyDays}
          onChange={(e) => {
            const days = Math.round(e.currentTarget.valueAsNumber)
            if (days >= 1 && days <= 365) changeSettings({ noReplyDays: days })
            e.currentTarget.value = String(settings.noReplyDays)
          }}
        />
        days
      </label>

      <h2 class="mt-8 mb-1 text-xl font-semibold">Browser button</h2>
      <p class="mb-4 text-muted">
        Drag this button to your bookmarks bar. Click it on a job posting, and Job Desk opens with the company, position and link filled in where the site provides them.
      </p>
      <a class="btn btn-primary cursor-grab" href={bookmarklet(location.origin)} onClick={(e) => e.preventDefault()}>Add to Job Desk</a>

      <h2 class="mt-8 mb-3 text-xl font-semibold">Data</h2>
      <Show
        when={confirming()}
        fallback={
          <div class="flex flex-wrap gap-3">
            <button type="button" class="btn" onClick={() => setConfirming('demo')}>Load demo data</button>
            <button type="button" class="btn btn-danger" onClick={() => setConfirming('empty')}>Start empty</button>
          </div>
        }
      >
        {(choice) => (
          <>
            <p class="mb-3 font-medium">This deletes every application stored here and cannot be undone.</p>
            <div class="flex flex-wrap gap-3">
              <button
                type="button"
                class="btn btn-danger"
                onClick={() => {
                  void replaceAll(choice() === 'demo' ? demoApplications() : [])
                  setConfirming(undefined)
                }}
              >
                {choice() === 'demo' ? 'Replace with demo data' : 'Delete everything'}
              </button>
              <button type="button" class="btn" onClick={() => setConfirming(undefined)}>Cancel</button>
            </div>
          </>
        )}
      </Show>
    </div>
  )
}
