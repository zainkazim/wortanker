import { activeBatch, levelPlan, stageNo } from '../engine/levels.ts'
import { countOutstanding, nextCheckpoint, toughEntries } from '../engine/planner.ts'
import { countLevels, countProgress } from '../engine/progress.ts'
import { displayStatus } from '../engine/reducer.ts'
import { berlinDate } from '../engine/time.ts'
import type { Corpus, SessionRecord, Snapshot } from '../engine/types.ts'
import { FACET_LABEL, formatDateTime, minutes, STATUS } from './labels.ts'

/** Progress as plain text, for reading or for sending to someone. A backup holds the full data. */
export function progressReport(snap: Snapshot, corpus: Corpus, sessions: SessionRecord[], now: number): string {
  const m = corpus.manifest
  const c = countProgress(snap, corpus, now)
  const batch = activeBatch(snap.user, m)
  const next = nextCheckpoint(snap, corpus, now)
  const studied = sessions.filter((s) => s.answered > 0)
  const sum = (f: (s: SessionRecord) => number) => studied.reduce((n, s) => n + f(s), 0)
  const hard = [...snap.words.values()].flatMap((w) => Object.entries(w.facets).filter(([, s]) => s.errorCount > 0).map(([f, s]) => ({ w, f: f as keyof typeof FACET_LABEL, s })))
    .sort((a, b) => b.s.errorCount - a.s.errorCount || (b.s.lastError?.at ?? 0) - (a.s.lastError?.at ?? 0))
  const tough = toughEntries(snap, corpus)
  const level = batch && levelPlan(m, snap.user.level!)
  return [
    `Wortanker progress, ${berlinDate(now)}`,
    batch && level ? `Now: ${level.level}, stage ${stageNo(m, batch.id)} of ${level.last - level.first + 1} (${batch.title})` : 'No level chosen yet.',
    ['WORDS', ...countLevels(snap, corpus, now).map((l) => `${l.level}: ${l.finished} finished, ${l.started} started, of ${l.words}`)].join('\n'),
    ['OVERALL', `Meanings recognised: ${c.recognised}`, `German words recalled: ${c.recalled}`, `Grammar lessons finished: ${c.lessonsDone}`,
      `Words to review now: ${countOutstanding(snap, corpus, now)}`, ...(next ? [`Next words open: ${formatDateTime(next)}`] : [])].join('\n'),
    ['STUDY', `Days: ${new Set(studied.map((s) => berlinDate(s.startedAt))).size}`, `Minutes: ${minutes(sum((s) => s.activeMs))}`,
      `Answers: ${sum((s) => s.answered)}, ${sum((s) => s.correct)} right without help`].join('\n'),
    [`HARDEST (${Math.min(20, hard.length)} of ${hard.length})`, ...hard.slice(0, 20).map(({ w, f, s }) =>
      `${corpus.entries.get(w.entryId)?.headword ?? w.entryId}, ${FACET_LABEL[f]}: ${s.errorCount}x wrong${s.lastError?.answer ? `, last "${s.lastError.answer}"` : ''}. ${STATUS[displayStatus(s, now)].label}`)].join('\n'),
    ...(tough.length ? [`TOUGH WORDS (${tough.length})\n${tough.map((e) => e.headword).join(', ')}`] : []),
    `A word is finished when it was written right on two different days. Word list ${m.corpusVersion}.`,
  ].join('\n\n')
}
