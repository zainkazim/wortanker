import { activeBatchId, inCurrentLevel } from './levels.ts'
import { displayStatus } from './reducer.ts'
import { eligibleAt } from './time.ts'
import type { Corpus, FacetDisplay, FacetId, Snapshot } from './types.ts'

export type Blocker =
  | { type: 'facet'; entryId: string; batchId: number; facetId: FacetId; status: Exclude<FacetDisplay, 'certified'>; availableAt: number | null }
  | { type: 'content_repair'; entryId: string; batchId: number }
  | { type: 'pending_sync'; count: number }
  | { type: 'version_mismatch'; expected: string; found: string }

/** Everything that stops the next batch. Empty means the active batch has passed. */
export function getGateBlockers(snap: Snapshot, corpus: Corpus, now: number, pending: number): Blocker[] {
  const out: Blocker[] = []
  const { manifest, entries } = corpus
  if (pending > 0) out.push({ type: 'pending_sync', count: pending })
  if (snap.user.corpusVersion !== manifest.corpusVersion) {
    out.push({ type: 'version_mismatch', expected: manifest.corpusVersion, found: snap.user.corpusVersion })
  }
  // Every opened batch counts, so an older word that is due or failed blocks too.
  // After a change of level, words never started in the other level do not.
  for (const batch of manifest.batches) {
    if (!snap.user.opened.includes(batch.id)) continue
    const current = inCurrentLevel(snap.user, manifest, batch.id)
    for (const entryId of batch.entryIds) {
      if (!current && !snap.words.has(entryId)) continue
      const entry = entries.get(entryId)
      if (!entry || entry.publicationStatus === 'suspended') {
        out.push({ type: 'content_repair', entryId, batchId: batch.id })
        continue
      }
      const word = snap.words.get(entryId)
      for (const facetId of entry.requiredFacetIds) {
        const s = word?.facets[facetId]
        const status = displayStatus(s, now)
        if (status === 'certified') continue
        const availableAt = status === 'awaiting_delay' && s?.firstPass ? eligibleAt(s.firstPass.at) : null
        out.push({ type: 'facet', entryId, batchId: batch.id, facetId, status, availableAt })
      }
    }
  }
  return out
}

export type GateState =
  | { kind: 'locked'; blockers: Blocker[] }
  | { kind: 'unlockable'; nextBatch: number }
  /** Passed, but the next planned batch has not been published. */
  | { kind: 'waiting_for_content' }
  | { kind: 'all_passed' }

export function getGateState(snap: Snapshot, corpus: Corpus, now: number, pending: number): GateState {
  const active = activeBatchId(snap.user, corpus.manifest)
  if (active === null) return { kind: 'waiting_for_content' }
  const blockers = getGateBlockers(snap, corpus, now, pending)
  if (blockers.length > 0) return { kind: 'locked', blockers }
  const next = active + 1
  if (corpus.manifest.batches.some((b) => b.id === next)) return { kind: 'unlockable', nextBatch: next }
  return next > corpus.manifest.plannedBatches ? { kind: 'all_passed' } : { kind: 'waiting_for_content' }
}

/** Older batches with something to act on pause new words. A check still waiting for its delay does not. */
export function introductionsPaused(snap: Snapshot, corpus: Corpus, now: number): boolean {
  const active = activeBatchId(snap.user, corpus.manifest)
  return getGateBlockers(snap, corpus, now, 0).some((b) =>
    b.type === 'facet' && b.batchId !== active && (b.availableAt === null || b.availableAt <= now))
}
