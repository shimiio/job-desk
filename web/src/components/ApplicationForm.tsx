import { createUniqueId, For, onMount, type JSX } from 'solid-js'
import { createStore, unwrap } from 'solid-js/store'
import { newDraft } from '../lib/defaults'
import { state } from '../lib/store'
import { LANGUAGE_LABEL, LANGUAGES, REQUIREMENT_LABEL, REQUIREMENTS, STATUS_LABEL, STATUSES, WORK_FORMATS, type Draft } from '../lib/types'

type TextKey = Exclude<keyof Draft, 'status' | 'workFormat' | 'sentIn' | 'requires'>

interface Props {
  title: string
  submitLabel: string
  initial: Draft
  onSubmit: (draft: Draft) => void
  onClose: () => void
}

export function ApplicationForm(props: Props) {
  let dialog!: HTMLDialogElement
  const uid = createUniqueId()
  // The form edits its own copy; nothing reaches the store before submit.
  const keys = Object.keys(newDraft()) as (keyof Draft)[]
  const [draft, setDraft] = createStore<Draft>(
    Object.fromEntries(keys.map((key) => [key, props.initial[key]])) as unknown as Draft,
  )

  onMount(() => dialog.showModal())

  const text = (key: TextKey, label: string, attrs: JSX.InputHTMLAttributes<HTMLInputElement> = {}) => (
    <div>
      <label class="label" for={`${uid}-${key}`}>{label}</label>
      <input id={`${uid}-${key}`} class="field" value={draft[key]} onInput={(e) => setDraft(key, e.currentTarget.value)} {...attrs} />
    </div>
  )

  function submit(event: SubmitEvent) {
    event.preventDefault()
    const result = { ...unwrap(draft), company: draft.company.trim(), position: draft.position.trim(), url: draft.url.trim() }
    dialog.close()
    props.onSubmit(result)
  }

  return (
    <dialog
      ref={dialog}
      aria-labelledby={`${uid}-title`}
      onClose={() => props.onClose()}
      class="dialog max-h-[92dvh] w-[min(720px,calc(100vw-1.5rem))] overflow-y-auto"
    >
      <form onSubmit={submit}>
        <h2 id={`${uid}-title`} class="mb-5 text-2xl font-semibold">{props.title}</h2>
        <div class="grid gap-4 sm:grid-cols-2">
          {text('company', 'Company', { required: true, pattern: '.*\\S.*', autofocus: true, autocomplete: 'off' })}
          {text('position', 'Position', { autocomplete: 'off' })}
          <div class="sm:col-span-2">
            {text('url', 'Link to the posting', { type: 'url', placeholder: 'https://', pattern: 'https?://.+', title: 'Start with http:// or https://' })}
          </div>
          <div>
            <label class="label" for={`${uid}-status`}>Status</label>
            <select id={`${uid}-status`} class="field" onChange={(e) => setDraft('status', e.currentTarget.value as Draft['status'])}>
              <For each={STATUSES}>{(status) => <option value={status} selected={status === draft.status}>{STATUS_LABEL[status]}</option>}</For>
            </select>
          </div>
          {text('appliedOn', 'Applied on', { type: 'date' })}
          {text('location', 'Location')}
          <div>
            <label class="label" for={`${uid}-format`}>Work format</label>
            <select id={`${uid}-format`} class="field" onChange={(e) => setDraft('workFormat', e.currentTarget.value as Draft['workFormat'])}>
              <For each={WORK_FORMATS}>{(format) => <option selected={format === draft.workFormat}>{format}</option>}</For>
            </select>
          </div>
        </div>
        <details class="mt-5" open>
          <summary class="min-h-11 py-2 font-medium">More details</summary>
          <div class="mt-2 grid gap-4 sm:grid-cols-2">
          {text('salary', 'Salary')}
          <div>
            <label class="label" for={`${uid}-sent-in`}>Sent in</label>
            <select id={`${uid}-sent-in`} class="field" onChange={(e) => setDraft('sentIn', e.currentTarget.value as Draft['sentIn'])}>
              <option value="" selected={!draft.sentIn}>Not noted</option>
              <For each={LANGUAGES}>{(entry) => <option value={entry} selected={entry === draft.sentIn}>{LANGUAGE_LABEL[entry]}</option>}</For>
            </select>
          </div>
          <div>
            <label class="label" for={`${uid}-requires`}>Languages required</label>
            <select id={`${uid}-requires`} class="field" onChange={(e) => setDraft('requires', e.currentTarget.value as Draft['requires'])}>
              <option value="" selected={!draft.requires}>Not noted</option>
              <For each={REQUIREMENTS}>{(entry) => <option value={entry} selected={entry === draft.requires}>{REQUIREMENT_LABEL[entry]}</option>}</For>
            </select>
          </div>
          {text('source', 'Source', { list: `${uid}-sources`, placeholder: 'LinkedIn, referral…' })}
          <datalist id={`${uid}-sources`}>
            <For each={[...new Set(state.items.map((item) => item.source).filter(Boolean))]}>{(value) => <option value={value} />}</For>
          </datalist>
          <div class="sm:col-span-2">{text('nextStep', 'Next step', { placeholder: 'Send a follow-up email' })}</div>
          {text('nextStepOn', 'Next step date', { type: 'date' })}
          {text('nextStepTime', 'Time, if it matters', { type: 'time' })}
          <div class="sm:col-span-2">
            <label class="label" for={`${uid}-description`}>Copy of the posting</label>
            <textarea
              id={`${uid}-description`}
              class="field min-h-32"
              placeholder="Paste the full text: postings often disappear before the interview"
              value={draft.description}
              onInput={(e) => setDraft('description', e.currentTarget.value)}
            />
          </div>
          </div>
        </details>
        <div class="mt-6 flex justify-end gap-3">
          <button type="button" class="btn" onClick={() => dialog.close()}>Cancel</button>
          <button type="submit" class="btn btn-primary">{props.submitLabel}</button>
        </div>
      </form>
    </dialog>
  )
}
