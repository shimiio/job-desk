import { addDays, parseDateKey, today } from './dates'
import { newId } from './id'
import { STATUS_LABEL, type Application, type HistoryEvent, type Status } from './types'

/** Company, position, sent this many days ago, answered after this many days (null: never), source */
const PAST: [string, string, number, number | null, string][] = [
  ['Marble & Pine', 'Web Developer', 128, 9, 'karriere.at'],
  ['Copper Lane', 'Junior Developer', 121, null, 'willhaben'],
  ['Vantage Mill', 'C# Developer', 120, 14, 'karriere.at'],
  ['Otterbeck IT', 'Frontend Developer', 107, 6, 'LinkedIn'],
  ['Halcyon Tools', 'Software Developer', 106, null, 'LinkedIn'],
  ['Juniper Grid', 'Backend Developer', 106, 21, 'StepStone'],
  ['Brightwell Print', 'Web Developer', 92, 11, 'karriere.at'],
  ['Saltmarsh Data', 'Python Developer', 85, null, 'LinkedIn'],
  ['Cobalt Orchard', 'Full-stack Developer', 78, 16, 'devjobs.at'],
  ['Rook & Sons', '.NET Developer', 77, 3, 'karriere.at'],
  ['Alder Point', 'Application Developer', 64, null, 'StepStone'],
  ['Windmere Apps', 'React Developer', 63, 13, 'LinkedIn'],
  ['Granite Loop', 'Software Engineer', 57, 26, 'karriere.at'],
  ['Pebble Transit', 'Junior Developer', 50, 8, 'devjobs.at'],
  ['Thistle Works', 'Web Developer', 49, null, 'LinkedIn'],
]

/** Fictional companies only. Dates are relative to today so the demo always looks current. */
export function demoApplications(): Application[] {
  const day = (offset: number) => addDays(today(), offset)
  const at = (offset: number, hour = 10) => {
    const date = parseDateKey(day(offset))
    date.setHours(hour)
    return date.toISOString()
  }
  const event = (offset: number, type: HistoryEvent['type'], text: string, to?: Status): HistoryEvent => ({
    id: newId(),
    at: at(offset),
    type,
    text,
    to,
  })
  const make = (data: Partial<Application> & Pick<Application, 'company' | 'position' | 'status' | 'events'>): Application => ({
    id: newId(),
    url: '',
    salary: '',
    location: '',
    workFormat: 'Remote',
    source: '',
    sentIn: 'en',
    requires: '',
    appliedOn: '',
    nextStep: '',
    nextStepOn: '',
    nextStepTime: '',
    notes: '',
    description: '',
    createdAt: data.events[0].at,
    ...data,
  })

  const past = PAST.map(([company, position, sent, reply, source], index) =>
    make({
      company, position, source, sentIn: index % 3 ? 'de' : 'en', requires: index % 4 ? 'de' : 'both', location: 'Vienna', workFormat: 'On-site', appliedOn: day(-sent),
      status: reply === null ? 'applied' : 'rejected',
      events: [
        event(-sent, 'created', 'Added to Job Desk'),
        ...(reply === null ? [] : [event(reply - sent, 'status', `${STATUS_LABEL.applied} → ${STATUS_LABEL.rejected}`, 'rejected')]),
      ],
    }),
  )

  return [
    ...past,
    make({
      company: 'Northwind Labs', position: 'Full-stack Developer', status: 'interview',
      url: 'https://example.com/jobs/full-stack', salary: '€55–65k', location: 'Berlin', workFormat: 'Hybrid', source: 'LinkedIn',
      appliedOn: day(-16), nextStep: 'Technical interview with the platform team', nextStepOn: day(0), nextStepTime: '15:00',
      notes: '## Prepare\n\n- Walk through the **task manager** project\n- EF Core: tracking, migrations, N+1\n- Solid vs React: what changes in practice\n\n## Ask them\n\n1. How do releases work?\n2. What would the first three months look like?',
      description: 'We are looking for a full-stack developer to join our platform team.\n\nYou will:\n- build internal tools with TypeScript and .NET\n- own features from idea to production\n\nWe expect:\n- experience with ASP.NET Core and a modern front-end framework\n- comfort with SQL and Docker',
      events: [event(-17, 'created', 'Added to Job Desk'), event(-16, 'status', 'Saved → Applied', 'applied'), event(-10, 'status', 'Applied → Screening', 'screening'), event(-9, 'note', 'Friendly call with the recruiter. Team of six, two-week cycles.'), event(-4, 'status', 'Screening → Interview', 'interview')],
    }),
    make({
      company: 'Fern & Field', position: 'Frontend Developer', status: 'screening', salary: '€48–56k', location: 'Amsterdam', source: 'Referral',
      appliedOn: day(-8), nextStep: 'Recruiter call', nextStepOn: day(2), nextStepTime: '11:30',
      events: [event(-9, 'created', 'Added to Job Desk'), event(-8, 'status', 'Saved → Applied', 'applied'), event(-3, 'status', 'Applied → Screening', 'screening')],
    }),
    make({
      company: 'Papertrail Studio', position: 'React Developer', status: 'applied', salary: '€45–52k', location: 'Prague', workFormat: 'On-site', source: 'karriere.at',
      appliedOn: day(-9), nextStep: 'Send a follow-up email', nextStepOn: day(-1),
      events: [event(-9, 'created', 'Added to Job Desk'), event(-9, 'status', 'Saved → Applied', 'applied')],
    }),
    make({
      company: 'Kilnworks', position: '.NET Developer', status: 'applied', salary: '€50–60k', location: 'Vienna', workFormat: 'Hybrid', source: 'LinkedIn',
      appliedOn: day(-14), events: [event(-15, 'created', 'Added to Job Desk'), event(-14, 'status', 'Saved → Applied', 'applied')],
    }),
    make({
      company: 'Slate Harbor', position: 'Software Developer', status: 'applied', location: 'Graz', workFormat: 'On-site', source: 'devjobs.at',
      appliedOn: day(-41), events: [event(-41, 'created', 'Added to Job Desk')],
    }),
    make({
      company: 'Tidemark', position: 'Junior Backend Developer', status: 'applied', location: 'Lisbon', source: 'devjobs.at',
      appliedOn: day(-2), events: [event(-3, 'created', 'Added to Job Desk'), event(-2, 'status', 'Saved → Applied', 'applied')],
    }),
    make({
      company: 'Orbit Bakery Systems', position: 'Software Engineer', status: 'offer', salary: '€58k', location: 'Warsaw', source: 'Referral',
      appliedOn: day(-31), nextStep: 'Reply to the offer', nextStepOn: day(4), notes: 'Offer: **€58k**, 26 days off, fully remote.\n\nStill to clarify: equipment budget and start date.',
      events: [event(-32, 'created', 'Added to Job Desk'), event(-31, 'status', 'Saved → Applied', 'applied'), event(-20, 'status', 'Applied → Interview', 'interview'), event(-2, 'status', 'Interview → Offer', 'offer')],
    }),
    make({
      company: 'Lumen Atlas', position: 'Python Developer, AI tools', status: 'saved', salary: '€60–70k', location: 'Anywhere in the EU', source: 'devjobs.at',
      nextStep: 'Tailor the resume and apply', nextStepOn: day(3), events: [event(-1, 'created', 'Added to Job Desk')],
    }),
    make({
      company: 'Quarry Digital', position: 'Web Developer', status: 'saved', location: 'Brno', workFormat: 'Hybrid', source: 'karriere.at',
      events: [event(-4, 'created', 'Added to Job Desk')],
    }),
    make({
      company: 'Blue Heron Software', position: 'Full-stack Engineer', status: 'rejected', salary: '€52–60k', location: 'Munich', workFormat: 'On-site', source: 'LinkedIn',
      appliedOn: day(-27), notes: 'They wanted more experience with Kubernetes.',
      events: [event(-28, 'created', 'Added to Job Desk'), event(-27, 'status', 'Saved → Applied', 'applied'), event(-12, 'status', 'Applied → Rejected', 'rejected')],
    }),
  ]
}
