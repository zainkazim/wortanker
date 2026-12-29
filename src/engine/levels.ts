import type { BatchInfo, Corpus, Entry, FacetId, Level, Manifest, UserState } from './types.ts'

export interface LevelPlan { level: Level; name: string; first: number; last: number }
/** Stages of 100 words. A1 to B1 is 2,500 words, B2 adds 1,500. */
export const LEVELS: LevelPlan[] = [
  { level: 'A1', name: 'Harbour', first: 1, last: 6 },
  { level: 'A2', name: 'Coast', first: 7, last: 13 },
  { level: 'B1', name: 'Open sea', first: 14, last: 25 },
  { level: 'B2', name: 'Deep water', first: 26, last: 40 },
]

export const levelPlan = (m: Manifest, level: Level): LevelPlan => m.levels.find((l) => l.level === level)!
export const levelOfBatch = (m: Manifest, id: number): LevelPlan => m.levels.find((l) => id >= l.first && id <= l.last)!
/** "Stage 2" counts inside its level. */
export const stageNo = (m: Manifest, id: number): number => id - levelOfBatch(m, id).first + 1

/** The stage the learner is on: the highest one opened in the chosen level. */
export function activeBatchId(user: UserState, m: Manifest): number | null {
  if (!user.level) return null
  const { first, last } = levelPlan(m, user.level)
  const open = user.opened.filter((id) => id >= first && id <= last)
  return open.length ? Math.max(...open) : null
}
export const activeBatch = (user: UserState, m: Manifest): BatchInfo | undefined => {
  const id = activeBatchId(user, m)
  return m.batches.find((b) => b.id === id)
}
/** Stages whose every entry counts. In other levels only words already started count. */
export const inCurrentLevel = (user: UserState, m: Manifest, batchId: number): boolean => !!user.level && levelOfBatch(m, batchId).level === user.level

/** Profiles from before levels existed kept one number. Their results stay; the level is asked once. */
export function upgradeUser(raw: UserState & { introducedThrough?: number }): UserState {
  if (raw.opened) return raw
  const { introducedThrough = 1, ...rest } = raw
  return { ...rest, level: null, opened: Array.from({ length: introducedThrough }, (_, i) => i + 1) }
}

const WORD_CHECKS = new Set<FacetId>(['headword', 'meaning', 'context'])
export const isGrammar = (f: FacetId): boolean => !WORD_CHECKS.has(f)
export const isLesson = (e: Entry): boolean => e.partOfSpeech === 'grammar'
export const wordIds = (corpus: Corpus, b: BatchInfo): string[] => b.entryIds.filter((id) => !id.startsWith('grammar-') && corpus.entries.has(id))
export const lessonIds = (b: BatchInfo): string[] => b.entryIds.filter((id) => id.startsWith('grammar-'))

export type Band = 'easy' | 'medium' | 'hard'
export const bandOf = (points: number): Band => (points <= 2 ? 'easy' : points <= 4 ? 'medium' : 'hard')
