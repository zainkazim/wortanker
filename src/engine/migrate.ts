import type { ContentChange, FacetId, FacetState, Manifest, WordState } from './types.ts'

/** Corrections made since the learner's version. An unknown version gets all of them. */
export function pendingChanges(manifest: Pick<Manifest, 'history' | 'changes'>, userVersion: string): ContentChange[] {
  const from = manifest.history.indexOf(userVersion)
  return manifest.changes.filter((c) => manifest.history.indexOf(c.fromVersion) >= from)
}

/** Resets only the checks a correction touched. Returns null when the word is unaffected. */
export function migrateWord(word: WordState, changes: ContentChange[], toVersion: string, at: number): WordState | null {
  const hit = new Set<FacetId>(changes.filter((c) => c.entryId === word.entryId).flatMap((c) => c.facetIds))
  const facets = { ...word.facets }
  let changed = false
  for (const f of hit) {
    const s = facets[f]
    if (!s || s.contentVersion === toVersion) continue // safe to run again after an interruption
    changed = true
    facets[f] = {
      ...s, status: 'needs_practice', firstPass: null, certifiedAt: null, reviewStep: 0, dueAt: null,
      lastError: { at, answer: '', kind: 'content_changed' }, contentVersion: toVersion,
    } satisfies FacetState
  }
  return changed ? { ...word, facets, revision: word.revision + 1 } : null
}
