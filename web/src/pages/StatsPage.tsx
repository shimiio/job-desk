import { A } from '@solidjs/router'
import CalendarDays from 'lucide-solid/icons/calendar-days'
import Compass from 'lucide-solid/icons/compass'
import Languages from 'lucide-solid/icons/languages'
import Route from 'lucide-solid/icons/route'
import Timer from 'lucide-solid/icons/timer'
import { createMemo, createSignal, For, onCleanup, onMount, Show } from 'solid-js'
import { Dynamic } from 'solid-js/web'
import { LookIcon, lookColor, lookOf, type Look } from '../components/Icon'
import { addDays, formatDate, parseDateKey, today } from '../lib/dates'
import { daysToReply, daysWaiting, formatDays, isWaiting } from '../lib/replies'
import { state } from '../lib/store'
import { LANGUAGE_LABEL, LANGUAGES, REQUIREMENT_LABEL, REQUIREMENTS, STATUS_LABEL, type Application } from '../lib/types'
import { portalOf } from './PortalsPage'

const sentItems = () => state.items.filter((item) => item.status !== 'saved' && item.appliedOn)
const applications = (count: number) => `${count} ${count === 1 ? 'application' : 'applications'}`

const TABS = [
  { label: 'Activity', icon: CalendarDays, view: Activity },
  { label: 'Journey', icon: Route, view: Journey },
  { label: 'Waiting', icon: Timer, view: Waiting },
  { label: 'Portals', icon: Compass, view: Portals },
  { label: 'Language', icon: Languages, view: LanguageStats },
]

export function StatsPage() {
  const [tab, setTab] = createSignal(TABS[0])
  return (
    <>
      <h1 class="sr-only">Stats</h1>
      <div role="group" aria-label="Statistic" class="mb-6 grid grid-cols-5 sm:flex sm:gap-1">
        <For each={TABS}>
          {(entry) => (
            <button
              type="button"
              aria-pressed={tab() === entry}
              class="flex min-h-11 flex-col items-center justify-center gap-1 rounded-xl px-0.5 py-2 text-[13px] font-medium transition-colors sm:flex-row sm:gap-2 sm:px-3 sm:text-base"
              classList={{ 'bg-tint text-ink': tab() === entry, 'text-muted hover:text-ink': tab() !== entry }}
              onClick={() => setTab(entry)}
            >
              <Dynamic component={entry.icon} size={18} aria-hidden="true" />
              {entry.label}
            </button>
          )}
        </For>
      </div>
      <Show when={sentItems().length} fallback={<p class="px-1 pb-4 text-muted">Send your first application, and this page will start to fill in.</p>}>
        <Dynamic component={tab().view} />
      </Show>
    </>
  )
}

function Finding(props: { title: string; note: string }) {
  return (
    <div class="mb-6 px-1">
      <h2 class="text-2xl font-semibold text-balance sm:text-3xl">{props.title}</h2>
      <p class="mt-1.5 text-muted">{props.note}</p>
    </div>
  )
}

const WEEKS = 26

function Activity() {
  const [hovered, setHovered] = createSignal('')
  const perDay = createMemo(() => {
    const counts = new Map<string, number>()
    for (const item of sentItems()) counts.set(item.appliedOn, (counts.get(item.appliedOn) ?? 0) + 1)
    return counts
  })
  const monday = addDays(today(), -((parseDateKey(today()).getDay() + 6) % 7))
  const weeks = Array.from({ length: WEEKS }, (_, week) =>
    Array.from({ length: 7 }, (_, day) => addDays(monday, (week - WEEKS + 1) * 7 + day)),
  )
  const sum = (days: string[]) => days.reduce((total, day) => total + (perDay().get(day) ?? 0), 0)
  const total = () => sum(weeks.flat())
  const describe = (day: string) => `${formatDate(day)}: ${applications(perDay().get(day) ?? 0)}`
  const monthLabel = (week: string[]) => {
    const first = week.find((day) => day.endsWith('-01'))
    return first ? parseDateKey(first).toLocaleDateString('en-GB', { month: 'short' }) : ''
  }

  return (
    <>
      <Finding title={`${applications(total())} in ${WEEKS} weeks`} note={`This week ${sum(weeks[WEEKS - 1])}, last week ${sum(weeks[WEEKS - 2])}.`} />
      <div class="grid gap-[3px] sm:gap-1.5" style={{ 'grid-template-columns': `2.2rem repeat(${WEEKS}, minmax(0, 1fr))` }} onMouseLeave={() => setHovered('')}>
        <span />
        <For each={weeks}>{(week) => <span class="h-5 overflow-visible text-sm whitespace-nowrap text-muted">{monthLabel(week)}</span>}</For>
        <For each={['Mon', '', 'Wed', '', 'Fri', '', 'Sun']}>
          {(label, day) => (
            <>
              <span class="self-center text-sm leading-none text-muted">{label}</span>
              <For each={weeks}>
                {(week) => (
                  <Show when={week[day()] <= today()} fallback={<span />}>
                    <span
                      role="img"
                      aria-label={describe(week[day()])}
                      class="aspect-square rounded-[3px] hover:outline-2 hover:outline-ink sm:rounded-md"
                      style={{ background: `var(--color-heat-${Math.min(3, perDay().get(week[day()]) ?? 0)})` }}
                      onMouseEnter={() => setHovered(week[day()])}
                      onClick={() => setHovered(week[day()])}
                    />
                  </Show>
                )}
              </For>
            </>
          )}
        </For>
      </div>
      <div class="mt-4 flex min-h-6 items-center justify-between gap-4 px-1 text-sm text-muted">
        <span>{hovered() ? describe(hovered()) : 'Each square is a day.'}</span>
        <span class="flex items-center gap-1.5">
          0 <For each={[0, 1, 2, 3]}>{(level) => <i class="size-3.5 rounded-[3px]" style={{ background: `var(--color-heat-${level})` }} />}</For> 3+
        </span>
      </div>
    </>
  )
}

const JOURNEY: { look: Look; label: string }[] = [
  { look: 'offer', label: STATUS_LABEL.offer },
  { look: 'interview', label: STATUS_LABEL.interview },
  { look: 'screening', label: STATUS_LABEL.screening },
  { look: 'applied', label: 'Waiting' },
  { look: 'silent', label: 'No reply' },
  { look: 'rejected', label: STATUS_LABEL.rejected },
]

function Journey() {
  let holder!: HTMLDivElement
  const [width, setWidth] = createSignal(640)
  onMount(() => {
    const observer = new ResizeObserver(([entry]) => setWidth(entry.contentRect.width))
    observer.observe(holder)
    onCleanup(() => observer.disconnect())
  })

  const SCALE_HEIGHT = 240
  const flow = createMemo(() => {
    const items = sentItems()
    const scale = SCALE_HEIGHT / items.length
    const outcomes = JOURNEY.map((entry) => ({ ...entry, count: items.filter((item) => lookOf(item) === entry.look).length })).filter((entry) => entry.count)
    let right = 0
    const placed = outcomes.map((entry) => {
      const thickness = entry.count * scale
      const slot = Math.max(thickness, 30) + 8
      const node = { ...entry, thickness, y: right + (slot - thickness) / 2 }
      right += slot
      return node
    })
    let left = (right - SCALE_HEIGHT) / 2
    return {
      total: items.length,
      height: right,
      top: left,
      nodes: placed.map((node) => {
        const from = left
        left += node.thickness
        return { ...node, from }
      }),
    }
  })
  const answered = () => sentItems().filter((item) => !isWaiting(item)).length

  return (
    <>
      <Finding title={`${answered()} of ${sentItems().length} got an answer`} note="Where every sent application stands now." />
      <div ref={holder}>
        <svg width={width()} height={flow().height} role="img" aria-label={flow().nodes.map((node) => `${node.label}: ${node.count}`).join(', ')} class="block max-w-full">
          <For each={flow().nodes}>
            {(node) => {
              const x1 = 10
              const x2 = () => width() - 138
              const middle = () => (x1 + x2()) / 2
              return (
                <g>
                  <path
                    d={`M${x1} ${node.from} C${middle()} ${node.from} ${middle()} ${node.y} ${x2()} ${node.y} V${node.y + node.thickness} C${middle()} ${node.y + node.thickness} ${middle()} ${node.from + node.thickness} ${x1} ${node.from + node.thickness}Z`}
                    fill={lookColor(node.look)}
                    opacity="0.35"
                  >
                    <title>{`${node.label}: ${node.count} of ${flow().total}`}</title>
                  </path>
                  <rect x={x2()} y={node.y} width="8" height={Math.max(2, node.thickness - 2)} rx="3" fill={lookColor(node.look)} />
                  <LookIcon look={node.look} x={x2() + 18} y={node.y + node.thickness / 2 - 9} />
                  <text x={x2() + 44} y={node.y + node.thickness / 2} dominant-baseline="central" fill="var(--color-ink)">
                    <tspan font-weight="600">{node.count}</tspan> {node.label}
                  </text>
                </g>
              )
            }}
          </For>
          <rect x="0" y={flow().top} width="8" height={SCALE_HEIGHT} rx="3" fill="var(--color-ink)" />
        </svg>
      </div>
    </>
  )
}

const BUCKETS = [
  { label: '1st week', from: 0, to: 7 },
  { label: '2nd week', from: 8, to: 14 },
  { label: '3rd week', from: 15, to: 21 },
  { label: '4th week', from: 22, to: 28 },
  { label: 'Later', from: 29, to: Infinity },
]
const ENOUGH_REPLIES = 5

function Waiting() {
  const replies = createMemo(() => sentItems().map(daysToReply).filter((days) => days !== undefined).sort((a, b) => a - b))
  const limit = () => replies()[Math.ceil(replies().length * 0.8) - 1]
  const rows = () => BUCKETS.map((bucket) => ({ label: bucket.label, count: replies().filter((days) => days >= bucket.from && days <= bucket.to).length }))
  const late = () =>
    sentItems().filter((item) => (daysWaiting(item) ?? 0) > limit()).sort((a, b) => a.appliedOn.localeCompare(b.appliedOn))

  return (
    <Show
      when={replies().length >= ENOUGH_REPLIES}
      fallback={<Finding title="Too early to say" note={`This needs ${ENOUGH_REPLIES} answers of any kind. You have ${replies().length} so far.`} />}
    >
      <Finding title={`Most answers come within ${formatDays(limit())}`} note={`That is 8 out of 10, based on ${replies().length} answers.`} />
      <Bars rows={rows().map((row) => ({ label: row.label, value: row.count, max: Math.max(...rows().map((entry) => entry.count)), text: String(row.count) }))} />
      <Show when={late().length}>
        <h3 class="mt-8 px-1 text-lg font-semibold">Probably no need to wait for these</h3>
        <p class="mb-2 px-1 text-muted">A late answer can still come, but it would be unusual.</p>
        <ul>
          <For each={late()}>
            {(item) => (
              <li class="relative flex items-center gap-3 rounded-xl px-1 py-2 hover:bg-tint">
                <LookIcon look={lookOf(item)} />
                <A href={`/applications/${item.id}`} class="min-w-0 flex-1 font-medium after:absolute after:inset-0">{item.company}</A>
                <span class="text-muted">{formatDays(daysWaiting(item)!)}</span>
              </li>
            )}
          </For>
        </ul>
      </Show>
    </Show>
  )
}

function Portals() {
  const rows = createMemo(() =>
    [...Map.groupBy(sentItems(), (item) => portalOf(item) || 'Other')]
      .map(([label, items]) => ({ label, sent: items.length, answered: items.filter((item) => !isWaiting(item)).length }))
      .sort((a, b) => b.sent - a.sent),
  )
  return (
    <>
      <Finding title={`Most went through ${rows()[0].label}`} note="Darker part: answered in any way, including a rejection." />
      <Bars
        rows={rows().map((row) => ({ label: row.label, value: row.answered, track: row.sent, max: rows()[0].sent, text: `${row.answered} of ${row.sent}` }))}
      />
    </>
  )
}

/** Leaves out empty rows; what was never noted comes last. */
function byLanguage<Key extends string>(keys: readonly Key[], labels: Record<Key, string>, read: (item: Application) => Key | '') {
  return [...keys, '' as const]
    .map((key) => {
      const items = sentItems().filter((item) => read(item) === key)
      return { label: key === '' ? 'Not noted' : labels[key], sent: items.length, answered: items.filter((item) => !isWaiting(item)).length }
    })
    .filter((row) => row.sent)
}

function LanguageStats() {
  const sentIn = createMemo(() => byLanguage(LANGUAGES, LANGUAGE_LABEL, (item) => item.sentIn))
  const requires = createMemo(() => byLanguage(REQUIREMENTS, REQUIREMENT_LABEL, (item) => item.requires))
  const count = (label: string) => sentIn().find((row) => row.label === label)?.sent ?? 0
  const bars = (rows: ReturnType<typeof sentIn>) =>
    rows.map((row) => ({ label: row.label, value: row.answered, track: row.sent, max: sentItems().length, text: `${row.answered} of ${row.sent}` }))
  return (
    <>
      <Finding title={`${count('German')} sent in German, ${count('English')} in English`} note="Darker part: answered in any way, including a rejection." />
      <h3 class="mb-3 px-1 text-lg font-semibold">Sent in</h3>
      <Bars rows={bars(sentIn())} />
      <h3 class="mt-8 mb-3 px-1 text-lg font-semibold">Languages required</h3>
      <Bars rows={bars(requires())} />
    </>
  )
}

function Bars(props: { rows: { label: string; value: number; track?: number; max: number; text: string }[] }) {
  const share = (value: number, max: number) => `${(value / Math.max(1, max)) * 100}%`
  return (
    <ul class="flex flex-col gap-3 px-1">
      <For each={props.rows}>
        {(row) => (
          <li class="grid grid-cols-[6.5rem_minmax(0,1fr)_4.25rem] items-center gap-3">
            <span class="break-words">{row.label}</span>
            <span class="relative h-5">
              <span class="absolute inset-y-0 left-0 rounded-r bg-heat-1" style={{ width: share(row.track ?? 0, row.max) }} />
              <span class="absolute inset-y-0 left-0 rounded-r bg-heat-3" style={{ width: share(row.value, row.max) }} />
            </span>
            <span class="text-right font-semibold whitespace-nowrap tabular-nums">{row.text}</span>
          </li>
        )}
      </For>
    </ul>
  )
}
