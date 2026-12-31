import { POLICY } from './policy.ts'
import { berlinDate, eligibleAt, nextBerlinMidnight } from './time.ts'
import type { Entry, FacetId, FacetState } from './types.ts'

/**
 * One word is one thing to learn. It has one open question at a time, never a separate track for each form:
 * meaning and word on the first day, the word again on another day, then single reviews with growing gaps.
 * The article belongs to the word. The other forms take turns with it in the reviews.
 */
export type Facets = Partial<Record<FacetId, FacetState>>
export type CheckReason = 'learning' | 'delayed_check' | 'repair' | 'review_due'
export interface NextCheck { facetId: FacetId; /** Open from this time. */ at: number; reason: CheckReason }

/** Most useful first. The helper verb is part of the participle question (Perfekt). */
const FORMS: FacetId[] = ['plural', 'participle', 'present_er', 'usage', 'comparative', 'superlative', 'preteritum', 'present_du', 'context']
const passed = (s: FacetState | undefined): s is FacetState => s?.status === 'awaiting_delay' || s?.status === 'certified'
const gap = (reviews: number): number => POLICY.reviewIntervalsMs[Math.min(reviews, POLICY.reviewIntervalsMs.length - 1)]!
export const rulesOf = (e: Entry): FacetId[] => e.requiredFacetIds.filter((f) => f.startsWith('rule_'))

/** When the word was learned: right on two different days. A lesson: every rule right once. Null while it is not. */
export function learnedAt(e: Entry, facets: Facets): number | null {
  const rules = rulesOf(e)
  if (rules.length > 0) return rules.every((f) => passed(facets[f])) ? Math.max(...rules.map((f) => facets[f]!.firstPass?.at ?? 0)) : null
  return facets.headword?.status === 'certified' ? facets.headword.certifiedAt ?? 0 : null
}
export const isLearned = (e: Entry, facets: Facets | undefined): boolean => !!facets && learnedAt(e, facets) !== null

/** The one question this word needs next, and when. */
export function nextCheck(e: Entry, facets: Facets, now: number): NextCheck {
  const rules = rulesOf(e)
  return rules.length > 0 ? nextRule(rules, facets, now) : nextForWord(e, facets)
}

function nextForWord(e: Entry, facets: Facets): NextCheck {
  const word = facets.headword
  if (word?.status === 'awaiting_delay') return { facetId: 'headword', at: eligibleAt(word.firstPass!.at), reason: 'delayed_check' }
  if (word?.status !== 'certified') {
    if (!word && !facets.meaning) return { facetId: 'meaning', at: 0, reason: 'learning' }
    return { facetId: 'headword', at: 0, reason: word?.status === 'needs_practice' ? 'repair' : 'learning' }
  }
  const forms = FORMS.filter((f) => e.requiredFacetIds.includes(f))
  const reviewed = forms.map((f) => facets[f]).filter(passed).map((s) => s.lastSuccessAt ?? 0).filter((at) => at >= (word.certifiedAt ?? 0))
  const reviews = word.reviewStep + reviewed.length
  const due = Math.max(word.lastSuccessAt ?? 0, ...reviewed) + gap(reviews)
  // Take turns: first a form, then the word, then the next form.
  const form = reviews % 2 === 0 ? forms.find((f) => !passed(facets[f])) : undefined
  const missed = form && facets[form]?.lastError?.at
  // A missed form comes back tomorrow, not again and again today.
  return { facetId: form ?? 'headword', at: missed ? Math.max(due, nextBerlinMidnight(missed)) : due, reason: 'review_due' }
}

/** Two rules on the first day, the other two on the next, then one at a time. */
function nextRule(rules: FacetId[], facets: Facets, now: number): NextCheck {
  const open = rules.filter((f) => !passed(facets[f]))
  if (open.length > 0) {
    const today = (f: FacetId) => [facets[f]?.lastSuccessAt, facets[f]?.lastError?.at].some((t) => t != null && berlinDate(t) === berlinDate(now))
    const next = open.find((f) => !today(f))
    return { facetId: next ?? open[0]!, at: next && rules.filter(today).length < 2 ? 0 : nextBerlinMidnight(now), reason: 'learning' }
  }
  const last = (f: FacetId) => facets[f]!.lastSuccessAt ?? 0
  const oldest = [...rules].sort((a, b) => last(a) - last(b))[0]!
  return { facetId: oldest, at: Math.max(...rules.map(last)) + gap(rules.filter((f) => facets[f]!.status === 'certified').length), reason: 'review_due' }
}
