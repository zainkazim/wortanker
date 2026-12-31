import { introductionsPaused } from './gate.ts'
import { activeBatch, isGrammar, isLesson } from './levels.ts'
import { POLICY } from './policy.ts'
import { pickTemplate } from './questions.ts'
import { displayStatus } from './reducer.ts'
import { berlinDate, eligibleAt } from './time.ts'
import type { Assistance, ConfirmedAttempt, Corpus, Entry, FacetId, FacetState, Snapshot, TonightItem, TonightSet } from './types.ts'

export type RoundItem =
  | { kind: 'introduce'; entryId: string; /** A known word, shown again because its forms start now. */ forms?: boolean }
  | { kind: 'question'; entryId: string; facetId: FacetId; templateId: string; reason: QuestionReason; /** Already missed once in this round. */ retry?: boolean }
export type QuestionReason = 'review_due' | 'delayed_check' | 'repair' | 'learning' | 'new' | 'practice'

/** The delayed pass must differ from the first pass; otherwise alternate with the last prompt. */
export const nextTemplate = (facetId: FacetId, s: FacetState | undefined): string =>
  pickTemplate(facetId, s?.status === 'awaiting_delay' && s.firstPass ? s.firstPass.templateId : s?.lastTemplateId ?? null)

/** Easy to hard: first recognise the word, then write it, then its forms. */
const ORDER: FacetId[] = ['meaning', 'context', 'article', 'headword', 'plural', 'present_er', 'present_du', 'auxiliary', 'participle', 'preteritum', 'comparative', 'superlative', 'usage', 'rule_1', 'rule_2', 'rule_3', 'rule_4']
const facetRank = (f: FacetId) => ORDER.indexOf(f)

/** Everything beyond knowing the word. The article belongs to the noun, and a lesson has no word to know first. */
const isForm = (f: FacetId): boolean => isGrammar(f) && f !== 'article' && !f.startsWith('rule_')

/**
 * The checks of a word that may be asked now. A form starts once the German word itself is finished,
 * and a word starts one form a day, so nobody gets the same verb again and again.
 */
export function openFacets(e: Entry, facets: Partial<Record<FacetId, FacetState>>, now: number): FacetId[] {
  const day = berlinDate(now)
  const today = (s: FacetState | undefined) => !!s && [s.lastSuccessAt, s.lastError?.at].some((t) => t != null && berlinDate(t) === day)
  let ready = ['certified', 'review_due'].includes(displayStatus(facets.headword, now)) && !e.requiredFacetIds.some((f) => isForm(f) && today(facets[f]))
  return e.requiredFacetIds.filter((f) => {
    if (!isForm(f) || facets[f]) return true
    if (!ready) return false
    ready = false
    return true
  })
}
/** At most one form of each word in a round. The most urgent one stays. */
function oneForm<T extends { entryId: string; facetId: FacetId }>(items: T[]): T[] {
  const seen = new Set<string>()
  return items.filter((i) => !isForm(i.facetId) || (!seen.has(i.entryId) && !!seen.add(i.entryId)))
}

/** Studied entries of opened batches, in list order. */
function* studied(snap: Snapshot, corpus: Corpus): Generator<[Entry, Partial<Record<FacetId, FacetState>>]> {
  for (const b of corpus.manifest.batches) {
    if (!snap.user.opened.includes(b.id)) continue
    for (const id of b.entryIds) {
      const e = corpus.entries.get(id)
      const w = snap.words.get(id)
      if (e && w && e.publicationStatus !== 'suspended') yield [e, w.facets]
    }
  }
}

/** Order by check, then word, so one answer is less likely to give away the next. */
const spread = <T extends { facetId: FacetId }>(items: T[]): T[] =>
  items.map((v, i) => ({ v, i })).sort((a, b) => facetRank(a.v.facetId) - facetRank(b.v.facetId) || a.i - b.i).map((x) => x.v)

/** Takes the most urgent questions, about 60% words and 40% grammar. If one kind runs short, the other fills up. */
function mix<T extends { facetId: FacetId }>(items: T[]): T[] {
  const size = POLICY.roundQuestions
  if (items.length <= size) return items
  const grammar = items.filter((i) => isGrammar(i.facetId)).length
  let g = Math.min(grammar, Math.max(Math.round(size * POLICY.grammarShare), size - (items.length - grammar)))
  let w = size - g
  return items.filter((i) => (isGrammar(i.facetId) ? g-- > 0 : w-- > 0))
}

export function planRound(snap: Snapshot, corpus: Corpus, now: number): RoundItem[] {
  type Q = Extract<RoundItem, { kind: 'question' }>
  const due: Q[] = [], delayed: Q[] = [], repair: Q[] = [], learning: Q[] = []
  for (const [e, facets] of studied(snap, corpus)) {
    for (const facetId of openFacets(e, facets, now)) {
      const s = facets[facetId]
      const add = (list: Q[], reason: QuestionReason) =>
        list.push({ kind: 'question', entryId: e.id, facetId, templateId: nextTemplate(facetId, s), reason })
      switch (displayStatus(s, now)) {
        case 'review_due': add(due, 'review_due'); break
        case 'awaiting_delay': if (now >= eligibleAt(s!.firstPass!.at)) add(delayed, 'delayed_check'); break
        case 'needs_practice': add(repair, 'repair'); break
        case 'learning': case 'not_started': add(learning, 'learning'); break
      }
    }
  }
  const questions = spread(mix(oneForm([...spread(due), ...spread(delayed), ...spread(repair), ...spread(learning)])))
  if (questions.length > 0 || introductionsPaused(snap, corpus, now)) {
    // Forms are shown before they are asked for the first time.
    const isNew = (q: Q) => isForm(q.facetId) && !snap.words.get(q.entryId)!.facets[q.facetId]
    const cards = questions.filter(isNew).map((q): RoundItem => ({ kind: 'introduce', entryId: q.entryId, forms: true }))
    const at = cards.length ? questions.findIndex(isNew) : 0
    return [...questions.slice(0, at), ...cards, ...questions.slice(at)]
  }

  const waiting = (activeBatch(snap.user, corpus.manifest)?.entryIds ?? [])
    .map((id) => corpus.entries.get(id))
    .filter((e): e is Entry => !!e && e.publicationStatus !== 'suspended' && !snap.words.has(e.id))
  // Five new words, plus a grammar lesson when one is next.
  let words = 0
  const fresh: Entry[] = []
  for (const e of waiting) {
    if (!isLesson(e) && ++words > POLICY.introducePerRound) break
    fresh.push(e)
  }
  const checks = fresh.flatMap((e) => openFacets(e, {}, now).map((facetId): Q => (
    { kind: 'question', entryId: e.id, facetId, templateId: nextTemplate(facetId, undefined), reason: 'new' })))
  return [...fresh.map((e): RoundItem => ({ kind: 'introduce', entryId: e.id })), ...spread(checks)]
}

/** Extra practice when nothing is due. It cannot speed up a delayed check. */
export function planOptionalPractice(snap: Snapshot, corpus: Corpus, now: number): RoundItem[] {
  const all: (Extract<RoundItem, { kind: 'question' }> & { last: number })[] = []
  for (const [e, facets] of studied(snap, corpus)) {
    for (const facetId of e.requiredFacetIds) {
      const s = facets[facetId]
      if (displayStatus(s, now) === 'awaiting_delay') {
        all.push({ kind: 'question', entryId: e.id, facetId, templateId: nextTemplate(facetId, s), reason: 'practice', last: s!.lastSuccessAt ?? 0 })
      }
    }
  }
  return all.sort((a, b) => a.last - b.last).slice(0, POLICY.roundQuestions).map(({ last: _, ...q }) => q)
}

/** A miss comes back once in the round. After that, or after a tip, it waits for a later round, so nobody gets stuck. */
export const comesBack = (item: RoundItem, assistance: Assistance[]): boolean =>
  item.kind === 'question' && !item.retry && !assistance.includes('tip')

/** Puts a missed question back after other questions, with a different prompt. */
export function requeue(queue: RoundItem[], missed: Extract<RoundItem, { kind: 'question' }>): RoundItem[] {
  const retry: RoundItem = { ...missed, retry: true, reason: 'repair', templateId: pickTemplate(missed.facetId, missed.templateId) }
  const at = Math.min(POLICY.retryGap, queue.length)
  return [...queue.slice(0, at), retry, ...queue.slice(at)]
}

/** Earliest time a waiting check opens, or null. */
export function nextCheckpoint(snap: Snapshot, corpus: Corpus, now: number): number | null {
  let best: number | null = null
  for (const [e, facets] of studied(snap, corpus)) {
    for (const f of e.requiredFacetIds) {
      const s = facets[f]
      if (s?.status !== 'awaiting_delay' || !s.firstPass) continue
      const at = eligibleAt(s.firstPass.at)
      if (at > now && (best === null || at < best)) best = at
    }
  }
  return best
}

export function countOutstanding(snap: Snapshot, corpus: Corpus, now: number): number {
  let n = 0
  for (const [e, facets] of studied(snap, corpus)) {
    for (const f of e.requiredFacetIds) {
      const s = facets[f]
      const d = displayStatus(s, now)
      if (d === 'review_due' || d === 'needs_practice' || (d === 'awaiting_delay' && now >= eligibleAt(s!.firstPass!.at))) n++
    }
  }
  return n
}

const MORPHOLOGY = new Set<FacetId>(['article', 'plural', 'present_du', 'present_er', 'participle', 'auxiliary', 'preteritum', 'comparative', 'superlative'])

/** Bedtime set: today's misses, repeated form errors, due items, then a few of today's new words. */
export function planTonight(
  snap: Snapshot, corpus: Corpus, attempts: ConfirmedAttempt[], now: number, version: number,
): TonightSet {
  const today = berlinDate(now)
  const todays = attempts.filter((a) => berlinDate(a.confirmedAt) === today)
  const missed = new Map<string, Set<FacetId>>()
  for (const a of todays) {
    if (a.outcome === 'wrong' || a.assistance.includes('reveal') || a.assistance.includes('tip')) {
      missed.set(a.entryId, (missed.get(a.entryId) ?? new Set()).add(a.facetId))
    }
  }
  const items: TonightItem[] = []
  const used = new Set<string>()
  const add = (entryId: string, facetIds: FacetId[], reason: TonightItem['reason']) => {
    if (used.has(entryId) || items.length >= POLICY.tonightMax || facetIds.length === 0) return
    used.add(entryId)
    items.push({ entryId, facetIds, reason })
  }
  const known = [...studied(snap, corpus)]
  for (const [e] of known) {
    const f = missed.get(e.id)
    if (f) add(e.id, e.requiredFacetIds.filter((x) => f.has(x)), 'missed_today')
  }
  for (const [e, facets] of known) {
    add(e.id, e.requiredFacetIds.filter((f) => MORPHOLOGY.has(f) && (facets[f]?.errorCount ?? 0) >= 2 && facets[f]?.status !== 'certified'), 'repeated_form_error')
  }
  for (const [e, facets] of known) {
    add(e.id, e.requiredFacetIds.filter((f) => ['review_due', 'needs_practice'].includes(displayStatus(facets[f], now))), 'review_due')
  }
  for (const [e, facets] of known) {
    if (berlinDate(snap.words.get(e.id)!.introducedAt) === today) add(e.id, openFacets(e, facets, now), 'new_today')
  }
  if (todays.length === 0) {
    const oldest = [...known].sort(([a], [b]) => snap.words.get(a.id)!.introducedAt - snap.words.get(b.id)!.introducedAt)
    for (const [e, facets] of oldest) add(e.id, openFacets(e, facets, now), 'older_word')
  }
  return { dateKey: today, version, createdAt: now, items, hadMainSession: todays.length > 0 }
}
