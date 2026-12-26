import { For, onMount } from 'solid-js'
import { HOTKEYS } from '../lib/hotkeys'

export function HotkeyHelp(props: { onClose: () => void }) {
  let dialog!: HTMLDialogElement
  onMount(() => dialog.showModal())
  return (
    <dialog ref={dialog} aria-labelledby="hotkeys-title" onClose={() => props.onClose()} class="dialog w-[min(460px,calc(100vw-1.5rem))]">
      <h2 id="hotkeys-title" class="mb-4 text-2xl font-semibold">Keyboard shortcuts</h2>
      <dl class="flex flex-col gap-2">
        <For each={HOTKEYS}>
          {(hotkey) => (
            <div class="flex items-center gap-4">
              <dt class="flex w-20 shrink-0 gap-1"><For each={hotkey.keys}>{(key) => <kbd>{key}</kbd>}</For></dt>
              <dd>{hotkey.label}</dd>
            </div>
          )}
        </For>
      </dl>
      <div class="mt-6 flex justify-end"><button type="button" class="btn" onClick={() => dialog.close()}>Close</button></div>
    </dialog>
  )
}
