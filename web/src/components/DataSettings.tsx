import { createSignal, Match, Show, Switch } from 'solid-js'
import { downloadBackup, readBackup, restoreBackup } from '../lib/backup'
import { demoApplications } from '../lib/demo'
import { replaceAll, state } from '../lib/store'

type Pending = { label: string; danger: string; run: () => Promise<void> }

export function DataSettings() {
  let picker!: HTMLInputElement
  const [pending, setPending] = createSignal<Pending>()
  const [message, setMessage] = createSignal('')

  const ask = (label: string, danger: string, run: () => Promise<void>) => {
    setMessage('')
    setPending({ label, danger, run })
  }

  async function choose() {
    const file = picker.files?.[0]
    picker.value = '' // So that the same file can be chosen again.
    if (!file) return
    try {
      const backup = readBackup(await file.text())
      ask(`Restore ${backup.applications.length} applications from ${file.name}?`, 'Replace with backup', () => restoreBackup(backup))
    } catch (cause) {
      setPending(undefined)
      setMessage(`${cause instanceof Error ? cause.message : 'Could not read the file.'} Nothing was changed.`)
    }
  }

  return (
    <section>
      <h2 class="mt-8 mb-1 text-xl font-semibold">Data</h2>
      <p class="mb-3 text-muted">Applications are stored on the server, portals and settings in this browser. A backup holds all of them.</p>
      <input ref={picker} type="file" accept=".json,application/json" class="hidden" aria-label="Backup file" onChange={() => void choose()} />
      <Switch>
        <Match when={pending()}>
          {(action) => (
            <>
              <p class="mb-3 font-medium">{action().label} This replaces the {state.items.length} applications stored now and cannot be undone.</p>
              <div class="flex flex-wrap gap-3">
                <button type="button" class="btn btn-danger" onClick={() => { void action().run(); setPending(undefined) }}>{action().danger}</button>
                <button type="button" class="btn" onClick={() => setPending(undefined)}>Cancel</button>
              </div>
            </>
          )}
        </Match>
        <Match when={true}>
          <div class="flex flex-wrap gap-3">
            <button type="button" class="btn btn-primary" onClick={downloadBackup}>Save backup</button>
            <button type="button" class="btn" onClick={() => picker.click()}>Restore backup</button>
            <button type="button" class="btn" onClick={() => ask('Load demo data?', 'Replace with demo data', () => replaceAll(demoApplications()))}>Load demo data</button>
            <button type="button" class="btn btn-danger" onClick={() => ask('Start empty?', 'Delete everything', () => replaceAll([]))}>Start empty</button>
          </div>
        </Match>
      </Switch>
      <Show when={message()}><p role="alert" class="mt-3 font-medium text-danger">{message()}</p></Show>
    </section>
  )
}
