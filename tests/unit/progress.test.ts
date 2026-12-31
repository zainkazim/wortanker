import { readdirSync, readFileSync } from 'node:fs'
import { expect, it } from 'vitest'
import { countProgress, dayStreak, sittingResult, wordStatus } from '../../src/engine/progress.ts'
import { bigCorpus, facet, H, snapshotOf, T0 } from './fixtures.ts'

it('counts are separate views and word status follows the weakest check', () => {
  const corpus = bigCorpus()
  const es = [...corpus.entries.values()].slice(0, 4)
  const snap = snapshotOf(es)
  snap.words.get('de-a0')!.facets.plural = facet({ dueAt: T0 })
  snap.words.get('de-a1')!.facets.meaning = facet({ status: 'needs_practice', dueAt: null })
  snap.words.get('de-a2')!.facets.headword = facet({ status: 'awaiting_delay', dueAt: null })
  const c = countProgress(snap, corpus, T0)
  expect(c).toMatchObject({ published: 103, introduced: 4, recognised: 3, recalled: 4, certifiedCurrent: 1, needAttention: 2 })
  expect(c.facets.plural).toEqual({ review_due: 1, certified: 3 })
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
  snap.words.get('de-a0')!.facets.plural = facet({ certifiedAt: T0 })
  snap.words.get('de-a1')!.introducedAt = T0
  const r = sittingResult(snap, corpus, T0 - H, T0)
  expect([r.finished.map((e) => e.id), r.met.map((e) => e.id)]).toEqual([['de-a0'], ['de-a1']])
})
