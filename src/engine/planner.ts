import { activeBatch, isLesson } from './levels.ts'
import { POLICY } from './policy.ts'
import { pickTemplate } from './questions.ts'
import { berlinDate } from './time.ts'
import type { Assistance, ConfirmedAttempt, Corpus, Entry, FacetId, FacetState, Snapshot, TonightItem, TonightSet } from './types.ts'
import { nextCheck, rulesOf, type CheckReason, type Facets, type NextCheck } from './word.ts'

export type RoundItem =
  | { kind: 'introduce'; entryId: string }
  | { kind: 'question'; entryId: string; facetId: FacetId; templateId: string; reason: QuestionReason; /** Already missed once in this round. */ retry?: boolean }
export type QuestionReason = CheckReason | 'new' | 'practice'
type Q = Extract<RoundItem, { kind: 'question' }>

/** The delayed pass must differ from the first pass; otherwise alternate with the last prompt. */
export const nextTemplate = (facetId: FacetId, s: FacetState | undefined): string =>
  pickTemplate(facetId, s?.status === 'awaiting_delay' && s.firstPass ? s.firstPass.templateId : s?.lastTemplateId ?? null)
const ask = (e: Entry, facetId: FacetId, facets: Facets, reason: QuestionReason): Q =>
  ({ kind: 'question', entryId: e.id, facetId, templateId: nextTemplate(facetId, facets[facetId]), reason })

/** Studied entries of opened batches, in list order. */
function* studied(snap: Snapshot, corpus: Corpus): Generator<[Entry, Facets]> {
  for (const b of corpus.manifest.batches) {
    if (!snap.user.opened.includes(b.id)) continue
    for (const id of b.entryIds) {
      const e = corpus.entries.get(id)
      const w = snap.words.get(id)
      if (e && w && e.publicationStatus !== 'suspended') yield [e, w.facets]
    }
  }
}

/** New words must not slip, so they come first. Reviews follow, the longest overdue first. */
const URGENCY: CheckReason[] = ['delayed_check', 'repair', 'learning', 'review_due']
function waiting(snap: Snapshot, corpus: Corpus, now: number): { e: Entry; facets: Facets; next: NextCheck }[] {
  return [...studied(snap, corpus)].map(([e, facets]) => ({ e, facets, next: nextCheck(e, facets, now) })).filter(({ next }) => next.at <= now)
    .sort((a, b) => URGENCY.indexOf(a.next.reason) - URGENCY.indexOf(b.next.reason) || a.next.at - b.next.at)
}

/** Known words first, one question each. Then five new ones: see them, pick the meanings, write them. */
export function planRound(snap: Snapshot, corpus: Corpus, now: number): RoundItem[] {
  const known = waiting(snap, corpus, now)
  const fresh = known.length > POLICY.catchUpAbove ? [] : newEntries(snap, corpus)
  const words = fresh.filter((e) => !isLesson(e))
  return [
    ...known.slice(0, fresh.length > 0 ? POLICY.roundWithNew : POLICY.roundQuestions).map(({ e, facets, next }) => ask(e, next.facetId, facets, next.reason)),
    ...fresh.map((e): RoundItem => ({ kind: 'introduce', entryId: e.id })),
    ...words.map((e) => ask(e, 'meaning', {}, 'new')),
    ...words.map((e) => ask(e, 'headword', {}, 'new')),
    ...fresh.filter(isLesson).flatMap((e) => rulesOf(e).slice(0, 2).map((f) => ask(e, f, {}, 'new'))),
  ]
}

/** The next five words, plus a grammar lesson when one is next. */
function newEntries(snap: Snapshot, corpus: Corpus): Entry[] {
  let words = 0
  const fresh: Entry[] = []
  for (const id of activeBatch(snap.user, corpus.manifest)?.entryIds ?? []) {
    const e = corpus.entries.get(id)
    if (!e || e.publicationStatus === 'suspended' || snap.words.has(id)) continue
    if (!isLesson(e) && ++words > POLICY.introducePerRound) break
    fresh.push(e)
  }
  return fresh
}

/** Extra practice when nothing is due: words that were right once. It cannot finish them sooner. */
export function planOptionalPractice(snap: Snapshot, corpus: Corpus): RoundItem[] {
  return [...studied(snap, corpus)].filter(([, f]) => f.headword?.status === 'awaiting_delay')
    .sort(([, a], [, b]) => (a.headword!.lastSuccessAt ?? 0) - (b.headword!.lastSuccessAt ?? 0))
    .slice(0, POLICY.roundQuestions).map(([e, facets]) => ask(e, 'headword', facets, 'practice'))
}

/** The learner's own list, without words that are being corrected. */
export const toughEntries = (snap: Snapshot, corpus: Corpus): Entry[] =>
  (snap.user.tough ?? []).flatMap((id) => corpus.entries.get(id) ?? []).filter((e) => e.publicationStatus !== 'suspended')

/** One turn through the tough words: write the known ones, then see the new ones and write them too. */
export function planTough(snap: Snapshot, corpus: Corpus): RoundItem[] {
  let unmet = 0
  const words = toughEntries(snap, corpus).filter((e) => snap.words.has(e.id) || ++unmet <= POLICY.introducePerRound).slice(0, POLICY.toughPerRound)
  const known = words.filter((e) => snap.words.has(e.id))
  const fresh = words.filter((e) => !snap.words.has(e.id))
  return [
    ...known.map((e) => ask(e, 'headword', snap.words.get(e.id)!.facets, 'practice')),
    ...fresh.map((e): RoundItem => ({ kind: 'introduce', entryId: e.id })),
    ...fresh.filter((e) => snap.user.opened.includes(e.batchId)).map((e) => ask(e, 'meaning', {}, 'new')),
    ...fresh.map((e) => ask(e, 'headword', {}, 'new')),
  ]
}

/** A miss comes back once in the round. After that, or after a tip, it waits for a later round, so nobody gets stuck. */
export const comesBack = (item: RoundItem, assistance: Assistance[]): boolean =>
  item.kind === 'question' && !item.retry && !assistance.includes('tip')

/** Puts a missed question back after other questions, with a different prompt. */
export function requeue(queue: RoundItem[], missed: Q): RoundItem[] {
  const retry: RoundItem = { ...missed, retry: true, reason: 'repair', templateId: pickTemplate(missed.facetId, missed.templateId) }
  const at = Math.min(POLICY.retryGap, queue.length)
  return [...queue.slice(0, at), retry, ...queue.slice(at)]
}

/** Earliest time a question opens, or null. */
export function nextCheckpoint(snap: Snapshot, corpus: Corpus, now: number): number | null {
  const later = [...studied(snap, corpus)].map(([e, f]) => nextCheck(e, f, now).at).filter((at) => at > now)
  return later.length > 0 ? later.reduce((a, b) => Math.min(a, b)) : null
}

/** Words with a question open now. */
export const countOutstanding = (snap: Snapshot, corpus: Corpus, now: number): number => waiting(snap, corpus, now).length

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
    add(e.id, e.requiredFacetIds.filter((f) => MORPHOLOGY.has(f) && (facets[f]?.errorCount ?? 0) >= 2 && facets[f]?.status === 'needs_practice'), 'repeated_form_error')
  }
  for (const { e, next } of waiting(snap, corpus, now)) add(e.id, [next.facetId], 'review_due')
  const main = (e: Entry): FacetId[] => isLesson(e) ? rulesOf(e).slice(0, 2) : ['headword']
  for (const [e] of known) {
    if (berlinDate(snap.words.get(e.id)!.introducedAt) === today) add(e.id, main(e), 'new_today')
  }
  if (todays.length === 0) {
    const oldest = [...known].sort(([a], [b]) => snap.words.get(a.id)!.introducedAt - snap.words.get(b.id)!.introducedAt)
    for (const [e] of oldest) add(e.id, main(e), 'older_word')
  }
  return { dateKey: today, version, createdAt: now, items, hadMainSession: todays.length > 0 }
}
