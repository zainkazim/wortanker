import { activeBatchId } from './levels.ts'
import { POLICY } from './policy.ts'
import type { Corpus, Snapshot } from './types.ts'
import { isLearned } from './word.ts'

export type Blocker =
  /** Words or lessons of this stage that were never shown. */
  | { type: 'not_met'; count: number }
  /** How many more have to be learned. */
  | { type: 'not_learned'; count: number }
  | { type: 'pending_sync'; count: number }
  | { type: 'version_mismatch'; expected: string; found: string }

/**
 * The next stage opens when every word here was met and 80% are learned.
 * Reviews of older words never hold it back.
 */
export function getGateBlockers(snap: Snapshot, corpus: Corpus, pending: number): Blocker[] {
  const out: Blocker[] = []
  const { manifest, entries } = corpus
  if (pending > 0) out.push({ type: 'pending_sync', count: pending })
  if (snap.user.corpusVersion !== manifest.corpusVersion) {
    out.push({ type: 'version_mismatch', expected: manifest.corpusVersion, found: snap.user.corpusVersion })
  }
  const active = activeBatchId(snap.user, manifest)
  const list = (manifest.batches.find((b) => b.id === active)?.entryIds ?? []).map((id) => entries.get(id)).filter((e) => !!e && e.publicationStatus !== 'suspended')
  const met = list.filter((e) => snap.words.has(e!.id)).length
  const learned = list.filter((e) => isLearned(e!, snap.words.get(e!.id)?.facets)).length
  const missing = Math.ceil(list.length * POLICY.stageShare) - learned
  if (met < list.length) out.push({ type: 'not_met', count: list.length - met })
  if (missing > 0) out.push({ type: 'not_learned', count: missing })
  return out
}

export type GateState =
  | { kind: 'locked'; blockers: Blocker[] }
  | { kind: 'unlockable'; nextBatch: number }
  /** Passed, but the next planned batch has not been published. */
  | { kind: 'waiting_for_content' }
  | { kind: 'all_passed' }

export function getGateState(snap: Snapshot, corpus: Corpus, pending: number): GateState {
  const active = activeBatchId(snap.user, corpus.manifest)
  if (active === null) return { kind: 'waiting_for_content' }
  const blockers = getGateBlockers(snap, corpus, pending)
  if (blockers.length > 0) return { kind: 'locked', blockers }
  const next = active + 1
  if (corpus.manifest.batches.some((b) => b.id === next)) return { kind: 'unlockable', nextBatch: next }
  return next > corpus.manifest.plannedBatches ? { kind: 'all_passed' } : { kind: 'waiting_for_content' }
}
