import { readdirSync, readFileSync } from 'node:fs'
import { expect, it } from 'vitest'
import { countProgress, dayStreak, sittingResult, wordStatus } from '../../src/engine/progress.ts'
import { bigCorpus, facet, H, snapshotOf, T0 } from './fixtures.ts'

it('counts are separate views and word status follows the German word', () => {
  const corpus = bigCorpus()
  const es = [...corpus.entries.values()].slice(0, 4)
  const snap = snapshotOf(es)
  snap.words.get('de-a0')!.facets.headword = facet({ lastSuccessAt: T0 - 20 * 24 * H })
  snap.words.get('de-a0')!.facets.plural = facet({ lastSuccessAt: T0 - 20 * 24 * H })
  snap.words.get('de-a1')!.facets.headword = facet({ status: 'needs_practice', dueAt: null, certifiedAt: null })
  snap.words.get('de-a2')!.facets.headword = facet({ status: 'awaiting_delay', dueAt: null, certifiedAt: null })
  snap.words.get('de-a3')!.facets.article = facet({ status: 'needs_practice', dueAt: null })
  expect(countProgress(snap, corpus, T0)).toMatchObject({ published: 103, introduced: 4, recognised: 4, recalled: 3, certifiedCurrent: 2, needAttention: 2 })
  expect(es.map((e) => wordStatus(e, snap.words.get(e.id), T0))).toEqual(['review_due', 'needs_practice', 'awaiting_delay', 'certified'])
  expect(wordStatus(es[0]!, undefined, T0)).toBe('not_introduced')
})

it('the engine imports nothing outside itself and never reads the clock', () => {
  for (const f of readdirSync('src/engine')) {
    const src = readFileSync(`src/engine/${f}`, 'utf8')
    for (const m of src.matchAll(/from '([^']+)'/g)) expect(m[1], f).toMatch(/^\.\/[a-z]+\.ts$/)
    expect(src, f).not.toMatch(/Date\.now|Math\.random|new Date\(\)/)
  }
})

it('FR-216: days in a row stop at a gap, and today may still be open', () => {
  const on = (...days: number[]) => days.map((d) => ({ id: `${d}`, startedAt: T0 - d * 24 * H, endedAt: null, activeMs: 1, answered: 1, correct: 1 }))
  expect([dayStreak([], T0), dayStreak(on(0, 1, 2, 4), T0), dayStreak(on(1, 2), T0), dayStreak(on(2, 3), T0)]).toEqual([0, 3, 2, 0])
})
it('FR-216: a sitting names the words it finished and the words it met', () => {
  const corpus = bigCorpus()
  const snap = snapshotOf([...corpus.entries.values()].slice(0, 3))
  snap.words.get('de-a0')!.facets.headword = facet({ certifiedAt: T0 })
  snap.words.get('de-a1')!.introducedAt = T0
  const r = sittingResult(snap, corpus, T0 - H)
  expect([r.finished.map((e) => e.id), r.met.map((e) => e.id)]).toEqual([['de-a0'], ['de-a1']])
})
