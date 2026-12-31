import { expect, it } from 'vitest'
import { countLevels } from '../../src/engine/progress.ts'
import { progressReport } from '../../src/ui/progressReport.ts'
import { bigCorpus, facet, snapshotOf, T0 } from './fixtures.ts'

it('FR-213: the report shows the level, the words of every level and the hardest questions', () => {
  const corpus = bigCorpus()
  const snap = snapshotOf([...corpus.entries.values()].slice(0, 4))
  snap.words.get('de-a1')!.facets.headword = facet({ status: 'needs_practice', dueAt: null, certifiedAt: null, errorCount: 3, lastError: { at: T0, answer: 'xyz' } as never })
  snap.user.tough = ['de-a1']
  const levels = countLevels(snap, corpus, T0)
  expect(levels.reduce((n, l) => n + l.started, 0)).toBe(4)
  expect(levels.reduce((n, l) => n + l.finished, 0)).toBe(3)
  const text = progressReport(snap, corpus, [{ id: 's', startedAt: T0, endedAt: null, activeMs: 600_000, answered: 9, correct: 7 }], T0)
  for (const l of levels) expect(text).toContain(`${l.level}: ${l.finished} finished, ${l.started} started, of ${l.words}`)
  expect(text).toContain('Minutes: 10')
  expect(text).toContain('TOUGH WORDS (1)\nEntscheidung')
  expect(text).toContain('Answers: 9, 7 right without help')
  expect(text).toMatch(/HARDEST \(1 of 1\)\n.*German word: 3x wrong, last "xyz"\. Needs practice/)
})
