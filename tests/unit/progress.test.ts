import { readdirSync, readFileSync } from 'node:fs'
import { expect, it } from 'vitest'
import { countProgress, wordStatus } from '../../src/engine/progress.ts'
import { bigCorpus, facet, snapshotOf, T0 } from './fixtures.ts'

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
