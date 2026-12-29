import { expect, it } from 'vitest'
import { migrateWord, pendingChanges } from '../../src/engine/migrate.ts'
import { noun, T0, wordWith } from './fixtures.ts'

it('AC21: a correction resets only the affected check and says why', () => {
  const w = wordWith(noun('de-a', 1, 1))
  const change = { fromVersion: 'v1', entryId: 'de-a', facetIds: ['plural' as const], reason: 'Wrong plural' }
  const m = migrateWord(w, [change], 'v2', T0)!
  expect(m.facets.plural).toMatchObject({ status: 'needs_practice', lastError: { kind: 'content_changed' }, contentVersion: 'v2' })
  expect(m.facets.article).toEqual(w.facets.article)
  expect(migrateWord(wordWith(noun('de-b', 1, 1)), [change], 'v2', T0)).toBeNull()
})
it('applies every correction since the learner\'s version, and no older one', () => {
  const c = (fromVersion: string) => ({ fromVersion, entryId: 'de-a', facetIds: [], reason: '' })
  const m = { history: ['v1', 'v2', 'v3'], changes: [c('v1'), c('v2')] }
  expect(pendingChanges(m, 'v1')).toHaveLength(2)
  expect(pendingChanges(m, 'v2')).toHaveLength(1)
  expect(pendingChanges(m, 'v3')).toHaveLength(0)
  expect(pendingChanges(m, 'unknown')).toHaveLength(2)
})
