import { describe, expect, it } from 'vitest'
import { comesBack, countOutstanding, nextCheckpoint, planOptionalPractice, planRound, planTonight, planTough, requeue, type RoundItem } from '../../src/engine/planner.ts'
import { getGateState } from '../../src/engine/gate.ts'
import { eligibleAt } from '../../src/engine/time.ts'
import { attempt, bigCorpus, corpusOf, facet, H, noun, snapshotOf, T0 } from './fixtures.ts'

const corpus = bigCorpus()
const b1 = [...corpus.entries.values()].filter((e) => e.batchId === 1)
const questions = (r: RoundItem[]) => r.filter((x) => x.kind === 'question')
const waiting = (at: number, templateId: string) => facet({ status: 'awaiting_delay', certifiedAt: null, dueAt: null, firstPass: { at, sessionId: 's0', templateId } })

describe('today', () => {
  const kinds = (r: RoundItem[]) => r.map((x) => (x.kind === 'question' ? x.facetId : x.kind))
  const DAY = 24 * H
  /** Known words that need nothing now, so a round shows only what the test sets up. */
  const quiet = () => snapshotOf(b1)
  const age = (days: number) => facet({ certifiedAt: T0 - days * DAY, lastSuccessAt: T0 - days * DAY, dueAt: T0 - days * DAY + 4 * DAY })

  it('FR-217: five new words: cards, then the meanings, then writing them. Ten questions', () => {
    expect(kinds(planRound(snapshotOf([]), corpus, T0))).toEqual([...Array(5).fill('introduce'), ...Array(5).fill('meaning'), ...Array(5).fill('headword')])
  })
  it('FR-217: a word has one open question at a time, whatever forms it has', () => {
    const snap = quiet()
    for (const w of snap.words.values()) for (const f of Object.values(w.facets)) { f.dueAt = T0 - 90 * DAY; f.lastSuccessAt = T0 - 400 * DAY; f.certifiedAt = T0 - 400 * DAY }
    const r = questions(planRound(snap, corpus, T0))
    expect(r).toHaveLength(15)
    expect(new Set(r.map((q) => q.entryId)).size).toBe(15)
    expect(countOutstanding(snap, corpus, T0)).toBe(100)
  })
  it('FR-217: reviews take turns: a form, then the word, then the next form', () => {
    const snap = snapshotOf([b1[50]!])
    const v = snap.words.get('de-a50')!
    v.facets = { meaning: facet(), headword: age(4) }
    const plan = (at: number) => questions(planRound(snap, corpus, at)).filter((q) => q.entryId === 'de-a50').map((q) => q.facetId)
    expect(plan(T0 - 1)).toEqual([])
    expect(plan(T0)).toEqual(['participle'])
    v.facets.participle = facet({ status: 'awaiting_delay', certifiedAt: null, dueAt: null, lastSuccessAt: T0, firstPass: { at: T0, sessionId: 's', templateId: 't' } })
    expect([plan(T0 + 14 * DAY - 1), plan(T0 + 14 * DAY)]).toEqual([[], ['headword']])
    v.facets.headword = { ...v.facets.headword!, reviewStep: 1, lastSuccessAt: T0 + 14 * DAY }
    expect([plan(T0 + 58 * DAY), plan(T0 + 59 * DAY)]).toEqual([[], ['present_er']])
  })
  it('FR-217: a missed form waits until tomorrow, and the word stays finished', () => {
    const snap = quiet()
    snap.words.get('de-a3')!.facets = { meaning: facet(), headword: age(5), plural: facet({ status: 'needs_practice', dueAt: null, certifiedAt: null, lastSuccessAt: null, lastError: { at: T0, answer: 'x', kind: 'wrong' } }) }
    expect(planRound(snap, corpus, T0 + H)).toEqual([])
    expect(planRound(snap, corpus, T0 + DAY)).toMatchObject([{ entryId: 'de-a3', facetId: 'plural' }])
  })
  it('FR-217: known words come before new ones, and never keep them away', () => {
    const snap = snapshotOf(b1.slice(0, 20))
    for (let i = 0; i < 20; i++) snap.words.get(`de-a${i}`)!.facets.headword = waiting(T0 - 30 * H, 'headword.from-english')
    const r = planRound(snap, corpus, T0)
    expect(r.slice(0, 10).every((q) => q.kind === 'question' && q.reason === 'delayed_check' && q.templateId === 'headword.from-meaning')).toBe(true)
    expect(r.filter((x) => x.kind === 'introduce')).toHaveLength(5)
  })
  it('FR-217: after a long break the first rounds are reviews only', () => {
    const snap = snapshotOf(b1.slice(0, 40))
    for (const w of snap.words.values()) w.facets.headword = waiting(T0 - 30 * H, 'headword.from-english')
    expect(kinds(planRound(snap, corpus, T0))).toEqual(Array(15).fill('headword'))
  })
  it('FR-217: a lesson asks two rules a day', () => {
    const lesson = noun('grammar-x', 1, 1, { partOfSpeech: 'grammar', requiredFacetIds: ['rule_1', 'rule_2', 'rule_3', 'rule_4'] })
    const c = corpusOf([[lesson]])
    expect(kinds(planRound(snapshotOf([]), c, T0))).toEqual(['introduce', 'rule_1', 'rule_2'])
    const snap = snapshotOf([lesson])
    const ok = (at: number) => facet({ status: 'awaiting_delay', certifiedAt: null, dueAt: null, lastSuccessAt: at, firstPass: { at, sessionId: 's', templateId: 't' } })
    snap.words.get('grammar-x')!.facets = { rule_1: ok(T0), rule_2: ok(T0) }
    expect(planRound(snap, c, T0 + H)).toEqual([])
    expect(kinds(planRound(snap, c, T0 + DAY))).toEqual(['rule_3'])
    snap.words.get('grammar-x')!.facets = { rule_1: ok(T0), rule_2: ok(T0), rule_3: ok(T0), rule_4: ok(T0) }
    expect(getGateState(snap, c, 0).kind).toBe('waiting_for_content') // finished
  })
  it('demands nothing when everything waits, and says when to return', () => {
    const snap = quiet()
    snap.words.get('de-a2')!.facets.headword = waiting(T0 - H, 'headword.from-english')
    expect(planRound(snap, corpus, T0)).toEqual([])
    expect(nextCheckpoint(snap, corpus, T0)).toBe(eligibleAt(T0 - H))
    expect(planOptionalPractice(snap, corpus)).toHaveLength(1)
  })
  it('AC11: never plans words from a locked batch', () => {
    expect(planRound(snapshotOf(b1), corpus, T0)).toEqual([])
  })
  it('retries a miss after other questions with another prompt', () => {
    const q = questions(planRound(snapshotOf([]), corpus, T0))
    const next = requeue(q.slice(1), q[0]!)
    expect(next[3]).toMatchObject({ entryId: q[0]!.entryId, facetId: 'meaning', templateId: 'meaning.typed' })
  })
  it('never blocks a round: a miss comes back once, and not at all after the tip', () => {
    const q = questions(planRound(snapshotOf([]), corpus, T0))
    expect(comesBack(q[0]!, [])).toBe(true)
    expect(comesBack(q[0]!, ['tip'])).toBe(false)
    expect(comesBack(requeue(q.slice(1), q[0]!)[3]!, [])).toBe(false)
  })
})

describe('AC25: tonight', () => {
  it('orders misses, form errors, due, new; caps at 12; gives reasons', () => {
    const snap = snapshotOf(b1.slice(0, 40))
    for (let i = 0; i < 20; i++) snap.words.get(`de-a${i}`)!.introducedAt = T0
    snap.words.get('de-a30')!.facets.headword = facet({ status: 'needs_practice', dueAt: null, certifiedAt: null })
    snap.words.get('de-a31')!.facets.plural = facet({ status: 'needs_practice', errorCount: 2, dueAt: null })
    const attempts = [{ ...attempt({ entryId: 'de-a35', outcome: 'wrong' }), confirmedAt: T0 }]
    const set = planTonight(snap, corpus, attempts, T0 + H, 1)
    expect(set.items).toHaveLength(12)
    expect(set.items.slice(0, 4).map((i) => [i.entryId, i.reason])).toEqual([
      ['de-a35', 'missed_today'], ['de-a31', 'repeated_form_error'], ['de-a30', 'review_due'], ['de-a0', 'new_today'],
    ])
    expect(set.items[0]!.facetIds).toEqual(['article'])
  })
  it('without study today it offers older words and says so; it never adds unseen words', () => {
    const set = planTonight(snapshotOf(b1.slice(0, 3)), corpus, [], T0, 1)
    expect(set.hadMainSession).toBe(false)
    expect(set.items.map((i) => i.reason)).toEqual(['older_word', 'older_word', 'older_word'])
  })
})

describe('FR-221: tough words', () => {
  const show = (r: RoundItem[]) => r.map((x) => `${x.entryId} ${x.kind === 'question' ? x.facetId : x.kind}`)
  it('writes known words, shows new ones first, and lets words of a later stage be practised too', () => {
    const snap = snapshotOf(b1.slice(0, 2), { tough: ['de-b0', 'de-a1', 'gone', 'de-a9'] })
    expect(show(planTough(snap, corpus))).toEqual(['de-a1 headword', 'de-b0 introduce', 'de-a9 introduce', 'de-a9 meaning', 'de-b0 headword', 'de-a9 headword'])
  })
  it('takes at most ten words, five of them new, in the order of the list', () => {
    const tough = b1.slice(0, 30).map((e) => e.id).reverse()
    const ids = [...new Set(planTough(snapshotOf(b1.slice(0, 15), { tough }), corpus).map((i) => i.entryId))]
    expect(ids).toEqual([14, 13, 12, 11, 10, 29, 28, 27, 26, 25].map((i) => `de-a${i}`))
  })
  it('an empty list has no round', () => expect(planTough(snapshotOf(b1), corpus)).toEqual([]))
})
