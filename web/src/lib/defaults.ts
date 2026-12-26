import { today } from './dates'
import { settings } from './settings'
import type { Draft } from './types'

/** What a new application starts with. Location and work format come from Settings. */
export const newDraft = (): Draft => ({
  company: '',
  position: '',
  url: '',
  salary: '',
  location: settings.location,
  workFormat: settings.workFormat,
  source: '',
  sentIn: settings.language,
  requires: '',
  status: 'applied',
  appliedOn: today(),
  nextStep: '',
  nextStepOn: '',
  nextStepTime: '',
  notes: '',
  description: '',
})
