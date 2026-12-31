import { isLesson, wordIds } from './levels.ts'
import { DAY } from './policy.ts'
import { displayStatus } from './reducer.ts'
import { berlinDate } from './time.ts'
import type { Corpus, Entry, FacetDisplay, FacetId, Level, SessionRecord, Snapshot, WordState } from './types.ts'

export type WordDisplay = 'not_introduced' | 'learning' | 'needs_practice' | 'awaiting_delay' | 'certified' | 'review_due' | 'suspended'

/** Word status is always derived from its checks: the least finished one wins. */
export function wordStatus(entry: Entry, word: WordState | undefined, now: number): WordDisplay {
  if (entry.publicationStatus === 'suspended') return 'suspended'
  if (!word) return 'not_introduced'
  const all = entry.requiredFacetIds.map((f) => displayStatus(word.facets[f], now))
  if (all.includes('needs_practice')) return 'needs_practice'
  if (all.includes('review_due')) return 'review_due'
  if (all.includes('not_started') || all.includes('learning')) return 'learning'
  return all.includes('awaiting_delay') ? 'awaiting_delay' : 'certified'
}

/** Overlapping views of the same words. Never add these together. */
export interface ProgressCounts {
  published: number
  introduced: number
  /** Meaning passed at least once and not failed since. */
  recognised: number
  /** German word passed at least once and not failed since. */
  recalled: number
  /** Every required check certified and none due. */
  certifiedCurrent: number
  /** Words with a due or failed check. */
  needAttention: number
  /** Grammar lessons with every question passed. */
  lessonsDone: number
  facets: Partial<Record<FacetId, Partial<Record<FacetDisplay, number>>>>
}

/** Days in a row with at least one answer. Today may still be open. It is for motivation only and never opens anything. */
export function dayStreak(sessions: SessionRecord[], now: number): number {
  const days = new Set(sessions.filter((s) => s.answered > 0).map((s) => berlinDate(s.startedAt)))
  const noon = Date.parse(`${berlinDate(now)}T12:00:00Z`)
  const has = (back: number) => days.has(berlinDate(noon - back * DAY))
  let n = 0
  while (has(n + (has(0) ? 0 : 1))) n++
  return n
}

/** What a sitting achieved: words met for the first time, and words that became finished. */
export function sittingResult(snap: Snapshot, corpus: Corpus, since: number, now: number): { met: Entry[]; finished: Entry[] } {
  const words = [...snap.words.values()].flatMap((w) => { const e = corpus.entries.get(w.entryId); return e ? [{ w, e }] : [] })
  return {
    met: words.filter(({ w }) => w.introducedAt >= since).map(({ e }) => e),
    finished: words.filter(({ w, e }) => wordStatus(e, w, now) === 'certified' && Object.values(w.facets).some((s) => (s.certifiedAt ?? 0) >= since)).map(({ e }) => e),
  }
}

export interface LevelCount { level: Level; words: number; started: number; finished: number }
/** Words per level, without grammar lessons. A finished word that is due again counts as started until it is reviewed. */
export function countLevels(snap: Snapshot, corpus: Corpus, now: number): LevelCount[] {
  return corpus.manifest.levels.map((l) => {
    const ids = corpus.manifest.batches.filter((b) => b.id >= l.first && b.id <= l.last).flatMap((b) => wordIds(corpus, b))
    return {
      level: l.level, words: ids.length, started: ids.filter((id) => snap.words.has(id)).length,
      finished: ids.filter((id) => wordStatus(corpus.entries.get(id)!, snap.words.get(id), now) === 'certified').length,
    }
  })
}

export function countProgress(snap: Snapshot, corpus: Corpus, now: number): ProgressCounts {
  const c: ProgressCounts = { published: [...corpus.entries.values()].filter((e) => !isLesson(e)).length, lessonsDone: 0, introduced: 0, recognised: 0, recalled: 0, certifiedCurrent: 0, needAttention: 0, facets: {} }
  for (const [id, w] of snap.words) {
    const e = corpus.entries.get(id)
    if (!e) continue
    if (!isLesson(e)) c.introduced++
    const passed = (f: FacetId) => ['awaiting_delay', 'certified'].includes(displayStatus(w.facets[f], now))
    if (passed('meaning')) c.recognised++
    if (passed('headword')) c.recalled++
    const status = wordStatus(e, w, now)
    if (status === 'certified') { if (isLesson(e)) c.lessonsDone++; else c.certifiedCurrent++ }
    if (status === 'needs_practice' || status === 'review_due') c.needAttention++
    for (const f of e.requiredFacetIds) {
      const row = (c.facets[f] ??= {})
      const d = displayStatus(w.facets[f], now)
      row[d] = (row[d] ?? 0) + 1
    }
  }
  return c
}
