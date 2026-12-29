import { LEVELS } from '../src/engine/levels.ts'
import { readStage } from './stage-files.ts'
import type { ContentChange } from '../src/engine/types.ts'
/** Bump `corpusVersion` and append to `history` for every content release. */
export const CONTENT = {
  corpusVersion: '2026.12.4-draft',
  history: ['2026.12.0-draft', '2026.12.1-draft', '2026.12.2-draft', '2026.12.3-draft', '2026.12.4-draft'],
  status: 'draft' as 'draft' | 'published',
  plannedEntries: LEVELS.at(-1)!.last * 100,
  plannedBatches: LEVELS.at(-1)!.last,
  levels: LEVELS,
  batchSize: 100,
  titles: {
    ...Object.fromEntries(Array.from({ length: LEVELS.at(-1)!.last }, (_, i) => i + 1).flatMap((n) => { const s = readStage(n); return s ? [[n, s.title]] : [] })),
    1: 'People and everyday basics', 7: 'Travel, home and plans', 14: 'Work, choices and society', 26: 'Economy, debate and change' } as Record<number, string>,
  changes: [] as ContentChange[],
}
