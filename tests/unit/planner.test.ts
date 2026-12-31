import { describe, expect, it } from 'vitest'
import { comesBack, countOutstanding, nextCheckpoint, planOptionalPractice, planRound, planTonight, requeue, type RoundItem } from '../../src/engine/planner.ts'
import { eligibleAt } from '../../src/engine/time.ts'
import { attempt, bigCorpus, facet, H, snapshotOf, T0 } from './fixtures.ts'

const corpus = bigCorpus()
const b1 = [...corpus.entries.values()].filter((e) => e.batchId === 1)
const questions = (r: RoundItem[]) => r.filter((x) => x.kind === 'question')
const waiting = (at: number) => facet({ status: 'awaiting_delay', certifiedAt: null, dueAt: null, firstPass: { at, sessionId: 's0', templateId: 'article.choice' } })

describe('today', () => {
  it('starts with five new words and all their checks, word recall first', () => {
    const r = planRound(snapshotOf([]), corpus, T0)
    expect(r.filter((x) => x.kind === 'introduce')).toHaveLength(5)
    expect(questions(r)).toHaveLength(20)
    expect(questions(r).slice(0, 5).every((q) => q.facetId === 'headword')).toBe(true)
  })
  it('puts due reviews before anything new, and uses a different prompt for the delayed check', () => {
    const snap = snapshotOf(b1.slice(0, 10))
    snap.words.get('de-a1')!.facets.plural = facet({ dueAt: T0 })
    snap.words.get('de-a2')!.facets.article = waiting(T0 - 30 * H)
    const r = planRound(snap, corpus, T0)
    expect(r).toMatchObject([
      { kind: 'question', entryId: 'de-a1', reason: 'review_due' },
      { kind: 'question', entryId: 'de-a2', reason: 'delayed_check', templateId: 'article.typed' },
    ])
    expect(countOutstanding(snap, corpus, T0)).toBe(2)
  })
  it('demands nothing when everything waits, and says when to return', () => {
    const snap = snapshotOf(b1)
    snap.words.get('de-a2')!.facets.article = waiting(T0 - H)
    expect(planRound(snap, corpus, T0)).toEqual([])
    expect(nextCheckpoint(snap, corpus, T0)).toBe(eligibleAt(T0 - H))
    expect(planOptionalPractice(snap, corpus, T0)).toHaveLength(1)
  })
  it('AC11: never plans words from a locked batch', () => {
    expect(planRound(snapshotOf(b1), corpus, T0)).toEqual([])
  })
  it('FR-105: a full round is 60% word questions and 40% grammar; one kind fills in when the other is short', () => {
    const snap = snapshotOf(b1.slice(0, 40))
    for (const w of snap.words.values()) for (const f of Object.values(w.facets)) f.dueAt = T0 - 1
    const grammar = (r: RoundItem[]) => questions(r).filter((q) => !['headword', 'meaning', 'context'].includes(q.facetId)).length
    const r = planRound(snap, corpus, T0)
    expect([questions(r).length, grammar(r)]).toEqual([20, 8])
    for (const w of snap.words.values()) { w.facets.headword!.dueAt = T0 + H; w.facets.meaning!.dueAt = T0 + H }
    const only = planRound(snap, corpus, T0)
    expect([questions(only).length, grammar(only)]).toEqual([20, 20])
  })
  it('retries a miss after other questions with another prompt', () => {
    const q = questions(planRound(snapshotOf([]), corpus, T0))
    const next = requeue(q.slice(1), q[0]!)
    expect(next[3]).toMatchObject({ entryId: q[0]!.entryId, facetId: 'headword', templateId: 'headword.from-meaning' })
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
    snap.words.get('de-a30')!.facets.meaning = facet({ dueAt: T0 - 1 })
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
