import { describe, expect, it } from 'vitest'
import { getGateBlockers, getGateState, introductionsPaused } from '../../src/engine/gate.ts'
import { planRound } from '../../src/engine/planner.ts'
import { withLevel } from '../../src/data/store.ts'
import { upgradeUser } from '../../src/engine/levels.ts'
import { bigCorpus, corpusOf, facet, H, noun, snapshotOf, T0, wordWith } from './fixtures.ts'

const corpus = bigCorpus()
const batch1 = [...corpus.entries.values()].filter((e) => e.batchId === 1)
const batch2 = [...corpus.entries.values()].filter((e) => e.batchId === 2)

describe('gate', () => {
  it('AC01: 99/100 with one failed article is locked and names it', () => {
    const snap = snapshotOf(batch1)
    snap.words.get('de-a7')!.facets.article = facet({ status: 'needs_practice', dueAt: null, firstPass: null })
    expect(getGateBlockers(snap, corpus, T0, 0)).toEqual([
      { type: 'facet', entryId: 'de-a7', batchId: 1, facetId: 'article', status: 'needs_practice', availableAt: null },
    ])
    expect(getGateState(snap, corpus, T0, 0).kind).toBe('locked')
  })
  it('AC02: one missing auxiliary is locked', () => {
    const snap = snapshotOf(batch1)
    delete snap.words.get('de-a50')!.facets.auxiliary
    expect(getGateBlockers(snap, corpus, T0, 0)).toMatchObject([{ entryId: 'de-a50', facetId: 'auxiliary', status: 'not_started' }])
  })
  it('AC08: an older word coming due blocks and pauses new words; history is kept', () => {
    const snap = snapshotOf([...batch1, ...batch2], { opened: [1, 2] })
    expect(getGateState(snap, corpusOf([batch1, batch2], 2), T0, 0).kind).toBe('all_passed')
    snap.words.get('de-a3')!.facets.plural = facet({ dueAt: T0 - 1 })
    expect(getGateBlockers(snap, corpus, T0, 0)).toMatchObject([{ entryId: 'de-a3', status: 'review_due', batchId: 1 }])
    expect(introductionsPaused(snap, corpus, T0)).toBe(true)
    expect(snap.user.opened).toEqual([1, 2])
  })
  it('a repaired older check waiting for its delay blocks advancement but not new words', () => {
    const snap = snapshotOf([...batch1, ...batch2], { opened: [1, 2] })
    snap.words.get('de-a3')!.facets.plural = facet({ status: 'awaiting_delay', certifiedAt: null, dueAt: null, firstPass: { at: T0 - H, sessionId: 'x', templateId: 'y' } })
    expect(getGateBlockers(snap, corpus, T0, 0)).toHaveLength(1)
    expect(introductionsPaused(snap, corpus, T0)).toBe(false)
    expect(introductionsPaused(snap, corpus, T0 + 30 * H)).toBe(true)
  })
  it('AC09: introduced words without evidence do not advance', () => {
    const snap = snapshotOf(batch1)
    for (const w of snap.words.values()) w.facets = {}
    expect(getGateBlockers(snap, corpus, T0, 0)).toHaveLength(99 * 4 + 6)
  })
  it('AC10: all certified, clear and synced opens exactly the next batch', () => {
    const snap = snapshotOf(batch1)
    expect(getGateState(snap, corpus, T0, 0)).toEqual({ kind: 'unlockable', nextBatch: 2 })
    expect(getGateState(snap, corpus, T0, 1)).toMatchObject({ kind: 'locked', blockers: [{ type: 'pending_sync', count: 1 }] })
  })
  it('blocks on version mismatch and suspended content', () => {
    const e = noun('de-x', 1, 1, { publicationStatus: 'suspended' })
    const c = corpusOf([[e]])
    expect(getGateBlockers({ user: snapshotOf([]).user, words: new Map([[e.id, wordWith(e)]]) }, c, T0, 0)).toMatchObject([{ type: 'content_repair' }])
    expect(getGateBlockers(snapshotOf(batch1, { corpusVersion: 'old' }), corpus, T0, 0)).toMatchObject([{ type: 'version_mismatch' }])
  })
  it('AC29: passing the last published batch is not "all passed" while more are planned', () => {
    const only = corpusOf([[noun('de-x', 1, 1)]], 25)
    const snap = snapshotOf([...only.entries.values()])
    expect(getGateState(snap, only, T0, 0).kind).toBe('waiting_for_content')
    expect(getGateState(snap, corpusOf([[noun('de-x', 1, 1)]], 1), T0, 0).kind).toBe('all_passed')
  })
})

describe('levels', () => {
  const two = corpusOf([[noun('de-a0', 1, 1), noun('de-a1', 2, 1)], [noun('de-b0', 3, 2)]], 2,
    [{ level: 'A1', name: 'Harbour', first: 1, last: 1 }, { level: 'A2', name: 'Coast', first: 2, last: 2 }])
  const [a0] = [...two.entries.values()]

  it('FR-101: nothing is taught until a level is chosen', () => {
    const snap = snapshotOf([], { level: null, opened: [] })
    expect(planRound(snap, two, T0)).toEqual([])
    expect(getGateState(snap, two, T0, 0).kind).toBe('waiting_for_content')
  })
  it('FR-102: starting at A2 teaches A2 words, and unseen A1 words do not block', () => {
    const user = withLevel(snapshotOf([], { level: null, opened: [] }).user, 'A2', two)
    expect(user).toMatchObject({ level: 'A2', opened: [2] })
    const snap = { user, words: new Map() }
    expect(planRound(snap, two, T0)[0]).toEqual({ kind: 'introduce', entryId: 'de-b0' })
    expect(getGateBlockers(snap, two, T0, 0).every((b) => 'entryId' in b && b.entryId === 'de-b0')).toBe(true)
  })
  it('FR-102: after moving up, words already started below still come back; going back opens nothing twice', () => {
    const snap = snapshotOf([a0!])
    snap.words.get('de-a0')!.facets.article = facet({ status: 'needs_practice', dueAt: null })
    snap.user = withLevel(snap.user, 'A2', two)
    expect(getGateBlockers(snap, two, T0, 0).filter((b) => 'batchId' in b && b.batchId === 1)).toMatchObject([{ entryId: 'de-a0', facetId: 'article' }])
    expect(planRound(snap, two, T0)).toMatchObject([{ kind: 'question', entryId: 'de-a0' }])
    expect(withLevel(snap.user, 'A1', two).opened).toEqual([1, 2])
  })
  it('finishing the last A1 stage leads into A2', () => {
    const snap = snapshotOf([...two.entries.values()].filter((e) => e.batchId === 1))
    expect(getGateState(snap, two, T0, 0)).toEqual({ kind: 'unlockable', nextBatch: 2 })
  })
  it('an older profile keeps its opened stages and is asked for a level', () => {
    const { level: _l, opened: _o, ...old } = snapshotOf([]).user
    expect(upgradeUser({ ...old, introducedThrough: 2 } as never)).toMatchObject({ level: null, opened: [1, 2] })
  })
})
