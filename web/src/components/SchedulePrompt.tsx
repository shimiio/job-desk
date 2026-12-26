import { createSignal, onMount } from 'solid-js'
import { update } from '../lib/store'
import type { Application } from '../lib/types'

/** Asked once, right after an application moves to Screening or Interview. */
export function SchedulePrompt(props: { application: Application; onClose: () => void }) {
  let dialog!: HTMLDialogElement
  const [what, setWhat] = createSignal(props.application.status === 'screening' ? 'Screening call' : 'Interview')
  const [date, setDate] = createSignal('')
  const [time, setTime] = createSignal('')
  onMount(() => dialog.showModal())

  function submit(event: SubmitEvent) {
    event.preventDefault()
    void update(props.application.id, { nextStep: what().trim(), nextStepOn: date(), nextStepTime: time() })
    dialog.close()
  }

  return (
    <dialog
      ref={dialog}
      aria-labelledby="schedule-title"
      onClose={() => props.onClose()}
      class="m-auto w-[min(440px,calc(100vw-1.5rem))] rounded-2xl bg-page p-5 text-ink backdrop:bg-black/50 sm:p-6"
    >
      <form onSubmit={submit}>
        <h2 id="schedule-title" class="text-2xl font-semibold">When is it?</h2>
        <p class="mt-1 mb-4 text-muted">{props.application.company}, {props.application.position}</p>
        <div class="grid grid-cols-2 gap-3">
          <div>
            <label class="label" for="schedule-date">Date</label>
            <input id="schedule-date" class="field" type="date" required autofocus value={date()} onInput={(e) => setDate(e.currentTarget.value)} />
          </div>
          <div>
            <label class="label" for="schedule-time">Time</label>
            <input id="schedule-time" class="field" type="time" value={time()} onInput={(e) => setTime(e.currentTarget.value)} />
          </div>
          <div class="col-span-2">
            <label class="label" for="schedule-what">What</label>
            <input id="schedule-what" class="field" value={what()} onInput={(e) => setWhat(e.currentTarget.value)} />
          </div>
        </div>
        <div class="mt-5 flex justify-end gap-3">
          <button type="button" class="btn" onClick={() => dialog.close()}>Skip</button>
          <button type="submit" class="btn btn-primary">Save date</button>
        </div>
      </form>
    </dialog>
  )
}
