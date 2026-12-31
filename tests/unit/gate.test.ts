import { describe, expect, it } from 'vitest'
import { getGateBlockers, getGateState } from '../../src/engine/gate.ts'
import { planRound } from '../../src/engine/planner.ts'
import { withLevel } from '../../src/data/store.ts'
import { upgradeUser } from '../../src/engine/levels.ts'
import { bigCorpus, corpusOf, facet, noun, snapshotOf, T0, wordWith } from './fixtures.ts'

const corpus = bigCorpus()
const batch1 = [...corpus.entries.values()].filter((e) => e.batchId === 1)
const batch2 = [...corpus.entries.values()].filter((e) => e.batchId === 2)

describe('gate', () => {
  const waitingWord = () => facet({ status: 'awaiting_delay', certifiedAt: null, dueAt: null })
  it('FR-219: opens when everything was seen and 80 of 100 words are learned', () => {
    const snap = snapshotOf(batch1)
    for (let i = 0; i < 20; i++) snap.words.get(`de-a${i}`)!.facets.headword = waitingWord()
    expect(getGateState(snap, corpus, 0).kind).toBe('unlockable')
    snap.words.get('de-a20')!.facets.headword = facet({ status: 'needs_practice', dueAt: null, certifiedAt: null })
    expect(getGateBlockers(snap, corpus, 0)).toEqual([{ type: 'not_learned', count: 1 }])
  })
  it('FR-219: one word never shown keeps it closed', () => {
    const snap = snapshotOf(batch1.slice(1))
    expect(getGateBlockers(snap, corpus, 0)).toEqual([{ type: 'not_met', count: 1 }])
  })
  it('FR-219: a missing form, a waiting review or an older stage never holds anyone back', () => {
    const snap = snapshotOf([...batch1, ...batch2], { opened: [1, 2] })
    delete snap.words.get('de-a50')!.facets.auxiliary
    snap.words.get('de-b0')!.facets.plural = facet({ status: 'needs_practice', dueAt: null })
    for (const w of snap.words.values()) w.facets.headword = facet({ dueAt: T0 - 1 })
    snap.words.get('de-a3')!.facets.headword = facet({ status: 'needs_practice', dueAt: null, certifiedAt: null })
    expect(getGateState(snap, corpusOf([batch1, batch2], 2), 0).kind).toBe('all_passed')
  })
  it('AC09: introduced words without evidence do not advance', () => {
    const snap = snapshotOf(batch1)
    for (const w of snap.words.values()) w.facets = {}
    expect(getGateBlockers(snap, corpus, 0)).toEqual([{ type: 'not_learned', count: 80 }])
  })
  it('AC10: all certified, clear and synced opens exactly the next batch', () => {
    const snap = snapshotOf(batch1)
    expect(getGateState(snap, corpus, 0)).toEqual({ kind: 'unlockable', nextBatch: 2 })
    expect(getGateState(snap, corpus, 1)).toMatchObject({ kind: 'locked', blockers: [{ type: 'pending_sync', count: 1 }] })
  })
  it('blocks on version mismatch, not on a suspended word', () => {
    const e = noun('de-x', 1, 1, { publicationStatus: 'suspended' })
    const c = corpusOf([[e]])
    expect(getGateBlockers({ user: snapshotOf([]).user, words: new Map([[e.id, wordWith(e)]]) }, c, 0)).toEqual([]) // a word we are correcting does not count
    expect(getGateBlockers(snapshotOf(batch1, { corpusVersion: 'old' }), corpus, 0)).toMatchObject([{ type: 'version_mismatch' }])
  })
  it('AC29: passing the last published batch is not "all passed" while more are planned', () => {
    const only = corpusOf([[noun('de-x', 1, 1)]], 25)
    const snap = snapshotOf([...only.entries.values()])
    expect(getGateState(snap, only, 0).kind).toBe('waiting_for_content')
    expect(getGateState(snap, corpusOf([[noun('de-x', 1, 1)]], 1), 0).kind).toBe('all_passed')
  })
})

describe('levels', () => {
  const two = corpusOf([[noun('de-a0', 1, 1), noun('de-a1', 2, 1)], [noun('de-b0', 3, 2)]], 2,
    [{ level: 'A1', name: 'Harbour', first: 1, last: 1 }, { level: 'A2', name: 'Coast', first: 2, last: 2 }])
  const [a0] = [...two.entries.values()]

  it('FR-101: nothing is taught until a level is chosen', () => {
    const snap = snapshotOf([], { level: null, opened: [] })
    expect(planRound(snap, two, T0)).toEqual([])
    expect(getGateState(snap, two, 0).kind).toBe('waiting_for_content')
  })
  it('FR-102: starting at A2 teaches A2 words, and unseen A1 words do not block', () => {
    const user = withLevel(snapshotOf([], { level: null, opened: [] }).user, 'A2', two)
    expect(user).toMatchObject({ level: 'A2', opened: [2] })
    const snap = { user, words: new Map() }
    expect(planRound(snap, two, T0)[0]).toEqual({ kind: 'introduce', entryId: 'de-b0' })
    expect(getGateBlockers(snap, two, 0)).toEqual([{ type: 'not_met', count: 1 }, { type: 'not_learned', count: 1 }])
  })
  it('FR-102: after moving up, words already started below still come back; going back opens nothing twice', () => {
    const snap = snapshotOf([a0!])
    snap.words.get('de-a0')!.facets.headword = facet({ status: 'needs_practice', dueAt: null, certifiedAt: null })
    snap.user = withLevel(snap.user, 'A2', two)
    expect(planRound(snap, two, T0)[0]).toMatchObject({ kind: 'question', entryId: 'de-a0', facetId: 'headword' })
    expect(withLevel(snap.user, 'A1', two).opened).toEqual([1, 2])
  })
  it('finishing the last A1 stage leads into A2', () => {
    const snap = snapshotOf([...two.entries.values()].filter((e) => e.batchId === 1))
    expect(getGateState(snap, two, 0)).toEqual({ kind: 'unlockable', nextBatch: 2 })
  })
  it('an older profile keeps its opened stages and is asked for a level', () => {
    const { level: _l, opened: _o, ...old } = snapshotOf([]).user
    expect(upgradeUser({ ...old, introducedThrough: 2 } as never)).toMatchObject({ level: null, opened: [1, 2] })
  })
})
