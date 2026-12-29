import type { ContentChange } from '../src/engine/types.ts'
/** Bump `corpusVersion` and append to `history` for every content release. */
export const CONTENT = {
  corpusVersion: '2026.12.0-draft',
  history: ['2026.12.0-draft'],
  status: 'draft' as 'draft' | 'published',
  plannedEntries: 2500,
  plannedBatches: 25,
  batchSize: 100,
  titles: { 1: 'People, everyday basics' } as Record<number, string>,
  changes: [] as ContentChange[],
}
