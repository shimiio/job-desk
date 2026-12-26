export const STATUSES = ['saved', 'applied', 'screening', 'interview', 'offer', 'rejected'] as const
export type Status = (typeof STATUSES)[number]

export const STATUS_LABEL: Record<Status, string> = {
  saved: 'Saved',
  applied: 'Applied',
  screening: 'Screening',
  interview: 'Interview',
  offer: 'Offer',
  rejected: 'Rejected',
}

export const WORK_FORMATS = ['Remote', 'Hybrid', 'On-site'] as const
export type WorkFormat = (typeof WORK_FORMATS)[number]

export interface HistoryEvent {
  id: string
  /** ISO timestamp */
  at: string
  type: 'created' | 'status' | 'note' | 'done'
  text: string
  /** The new status, for status events */
  to?: Status
}

export interface Application {
  id: string
  company: string
  position: string
  url: string
  salary: string
  location: string
  workFormat: WorkFormat
  source: string
  status: Status
  /** Local calendar date, YYYY-MM-DD, or empty */
  appliedOn: string
  nextStep: string
  /** Local calendar date, YYYY-MM-DD, or empty */
  nextStepOn: string
  /** HH:mm, or empty */
  nextStepTime: string
  /** Markdown */
  notes: string
  /** Copy of the original posting, plain text */
  description: string
  createdAt: string
  events: HistoryEvent[]
}

export type Draft = Omit<Application, 'id' | 'createdAt' | 'events'>
