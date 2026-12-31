import type { Blocker } from '../engine/gate.ts'
import { DEFAULT_SETTINGS, POLICY } from '../engine/policy.ts'
import { levelPlan } from '../engine/levels.ts'
import { reduceFacet } from '../engine/reducer.ts'
import type {
  AttemptEvent, ConfirmedAttempt, ContentReport, Corpus, GateReceipt, Level, SessionRecord, Settings, Snapshot, TonightSet, UserState, WordState,
} from '../engine/types.ts'

export type GateResult = { ok: true; receipt: GateReceipt } | { ok: false; blockers: Blocker[] }
export interface CommitResult { duplicate: boolean; word: WordState; gateRevision: number }
export interface ExportData {
  format: 'wortanker-export'; formatVersion: 1; exportedAt: string
  corpusVersion: string; policyVersion: string; policy: typeof POLICY
  user: UserState; words: WordState[]; attempts: ConfirmedAttempt[]
  sessions: SessionRecord[]; tonight: TonightSet[]; gates: GateReceipt[]; reports: ContentReport[]
}
export type DeleteStage = 'freeze' | 'attempts' | 'words' | 'sessions' | 'tonight' | 'gates' | 'reports' | 'meta' | 'profile'

/** The confirmed record. A rejected promise means nothing was confirmed. */
export interface ProgressStore {
  /** Best estimate of the store's clock. */
  now(): number
  /** Creates the profile on first use. */
  load(corpus: Corpus): Promise<Snapshot>
  /** Idempotent by eventId. */
  commitAttempt(event: AttemptEvent): Promise<CommitResult>
  /** Re-checks the gate against confirmed state and opens at most one batch. */
  confirmGate(corpus: Corpus, pending: number): Promise<GateResult>
  /** Sets the level and opens its first stage. Nothing learned elsewhere is lost. */
  setLevel(level: Level, corpus: Corpus): Promise<UserState>
  /** Applies content corrections. Returns how many words changed. */
  migrate(corpus: Corpus): Promise<number>
  attemptsSince(ms: number): Promise<ConfirmedAttempt[]>
  saveSession(s: SessionRecord): Promise<void>
  sessions(): Promise<SessionRecord[]>
  saveTonight(s: TonightSet): Promise<void>
  tonight(dateKey: string): Promise<TonightSet | null>
  saveSettings(s: Settings): Promise<void>
  saveTough(ids: string[]): Promise<void>
  report(r: ContentReport): Promise<void>
  reports(): Promise<ContentReport[]>
  /** Local mode only. */
  deleteReport?(id: string): Promise<void>
  exportAll(): Promise<ExportData>
  /** Replaces everything on this device, all or nothing. Local mode only: an account syncs instead. */
  restore?(data: ExportData): Promise<void>
  /** Can be run again after an interruption. */
  deleteAll(onStage: (s: DeleteStage) => void): Promise<void>
  /** True when an earlier deletion did not finish. */
  deletionPending(): Promise<boolean>
}

/** An event the store will never accept. It is set aside, not retried and not lost. */
export class PermanentError extends Error {}

export const newUser = (corpus: Corpus): UserState => ({
  level: null, opened: [], corpusVersion: corpus.manifest.corpusVersion, policyVersion: POLICY.version, gateRevision: 0, settings: DEFAULT_SETTINGS,
})

export function withLevel(user: UserState, level: Level, corpus: Corpus): UserState {
  const { first, last } = levelPlan(corpus.manifest, level)
  const opened = user.opened.some((id) => id >= first && id <= last) ? user.opened : [...user.opened, first]
  return { ...user, level, opened, gateRevision: user.gateRevision + 1 }
}
/** Opening a stage may lead into the next level. */
export const withBatch = (user: UserState, batch: number, level: Level): UserState =>
  ({ ...user, level, opened: [...user.opened, batch], gateRevision: user.gateRevision + 1 })

/** The one place an answer changes state. Both stores call it inside a transaction. */
export function applyAttempt(user: UserState, word: WordState | undefined, e: AttemptEvent, confirmedAt: number): { user: UserState; word: WordState } {
  if (!user.opened.includes(e.batchId)) throw new PermanentError(`Batch ${e.batchId} is still locked.`)
  const base: WordState = word ?? { entryId: e.entryId, batchId: e.batchId, introducedAt: confirmedAt, facets: {}, revision: 0 }
  return {
    user: { ...user, gateRevision: user.gateRevision + 1 },
    word: { ...base, facets: { ...base.facets, [e.facetId]: reduceFacet(base.facets[e.facetId], e, confirmedAt) }, revision: base.revision + 1 },
  }
}

/** Confirmed state plus unsent answers. For planning the next question only, never for counts or the gate. */
export function withPending(snap: Snapshot, pending: AttemptEvent[], now: number): Snapshot {
  if (pending.length === 0) return snap
  const words = new Map(snap.words)
  for (const e of pending) {
    if (!snap.user.opened.includes(e.batchId)) continue
    words.set(e.entryId, applyAttempt(snap.user, words.get(e.entryId), e, now).word)
  }
  return { user: snap.user, words }
}

export const openedIds = (corpus: Corpus, opened: number[]): string[] =>
  corpus.manifest.batches.filter((b) => opened.includes(b.id)).flatMap((b) => b.entryIds)
