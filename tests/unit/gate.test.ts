import { describe, expect, it } from 'vitest'
import { getGateBlockers, getGateState, introductionsPaused } from '../../src/engine/gate.ts'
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
    const snap = snapshotOf([...batch1, ...batch2], { introducedThrough: 2 })
    expect(getGateState(snap, corpusOf([batch1, batch2], 2), T0, 0).kind).toBe('all_passed')
    snap.words.get('de-a3')!.facets.plural = facet({ dueAt: T0 - 1 })
    expect(getGateBlockers(snap, corpus, T0, 0)).toMatchObject([{ entryId: 'de-a3', status: 'review_due', batchId: 1 }])
    expect(introductionsPaused(snap, corpus, T0)).toBe(true)
    expect(snap.user.introducedThrough).toBe(2)
  })
  it('a repaired older check waiting for its delay blocks advancement but not new words', () => {
    const snap = snapshotOf([...batch1, ...batch2], { introducedThrough: 2 })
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
