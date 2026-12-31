import { POLICY } from './policy.ts'
import { berlinDate, eligibleAt } from './time.ts'
import type { AttemptEvent, FacetDisplay, FacetState } from './types.ts'

export const displayStatus = (s: FacetState | undefined, now: number): FacetDisplay =>
  !s ? 'not_started' : s.status === 'certified' && s.dueAt !== null && now >= s.dueAt ? 'review_due' : s.status

const blank = (e: AttemptEvent): FacetState => ({
  status: 'learning', firstPass: null, certifiedAt: null, reviewStep: 0, dueAt: null,
  lastSuccessAt: null, lastTemplateId: null, lastError: null, errorCount: 0,
  contentVersion: e.contentVersion, policyVersion: e.policyVersion,
})

export function isDelayEligible(s: FacetState, e: Pick<AttemptEvent, 'sessionId' | 'templateId'>, at: number): boolean {
  const f = s.firstPass
  return f !== null && at >= f.at + POLICY.minDelayMs && berlinDate(at) !== berlinDate(f.at) && at >= eligibleAt(f.at)
    && e.sessionId !== f.sessionId && e.templateId !== f.templateId
}

/**
 * Applies one attempt to one check. Pure: `confirmedAt` is the store's commit time,
 * so time spent offline never counts towards the delay.
 */
export function reduceFacet(prev: FacetState | undefined, e: AttemptEvent, confirmedAt: number): FacetState {
  const s: FacetState = { ...(prev ?? blank(e)), lastTemplateId: e.templateId }
  const revealed = e.assistance.includes('reveal')
  const display = displayStatus(prev, confirmedAt)

  if (revealed || e.outcome === 'wrong') {
    s.lastError = { at: confirmedAt, answer: e.answer, kind: revealed ? 'revealed' : 'wrong' }
    s.errorCount += 1
    if (display === 'certified') return s // not due: logged, no reset
    return { ...s, status: 'needs_practice', firstPass: null, certifiedAt: null, reviewStep: 0, dueAt: null }
  }

  // Needing the answer for something once known means it was forgotten. For a word still being learnt it is no mistake.
  if (e.assistance.includes('tip') && (display === 'awaiting_delay' || display === 'review_due')) {
    s.lastError = { at: confirmedAt, answer: e.answer, kind: 'revealed' }
    s.errorCount += 1
    return { ...s, status: 'needs_practice', firstPass: null, certifiedAt: null, reviewStep: 0, dueAt: null }
  }

  if (e.assistance.length > 0 || e.outcome === 'near_miss') return s // practice only

  s.lastSuccessAt = confirmedAt
  s.contentVersion = e.contentVersion
  s.policyVersion = e.policyVersion
  const intervals = POLICY.reviewIntervalsMs

  switch (display) {
    case 'certified':
      return s
    case 'review_due': {
      const step = Math.min(s.reviewStep + 1, intervals.length - 1)
      return { ...s, reviewStep: step, dueAt: confirmedAt + intervals[step]! }
    }
    case 'awaiting_delay':
      if (!isDelayEligible(s, e, confirmedAt)) return s
      return { ...s, status: 'certified', certifiedAt: confirmedAt, reviewStep: 0, dueAt: confirmedAt + intervals[0]! }
    default:
      return { ...s, status: 'awaiting_delay', firstPass: { at: confirmedAt, sessionId: e.sessionId, templateId: e.templateId } }
  }
}
