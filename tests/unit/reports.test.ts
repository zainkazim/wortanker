import 'fake-indexeddb/auto'
import { expect, it } from 'vitest'
import { allItems } from '../../content/expand.ts'
import { pack, unpack } from '../../src/content/pack.ts'
import { LocalStore } from '../../src/data/localStore.ts'
import { reportText } from '../../src/ui/reports.ts'
import { corpusOf, noun } from './fixtures.ts'

it('packing the word list loses nothing and makes it much smaller', () => {
  const entries = allItems().map((i) => i.entry())
  const text = JSON.stringify(pack(entries))
  expect(unpack(JSON.parse(text))).toEqual(entries)
  expect(text.length).toBeLessThan(JSON.stringify(entries).length * 0.7)
})

const report = { id: 'r1', entryId: 'de-tuer', facetId: 'plural' as const, templateId: 'plural-1', contentVersion: 'v1', reason: 'Plural looks wrong', createdAt: Date.UTC(2026, 11, 29, 12) }

it('a report keeps enough to find the word again', () => {
  const text = reportText([report, { ...report, id: 'r2', entryId: 'gone', facetId: null, templateId: null }], corpusOf([[noun('de-tuer', 1, 1, { headword: 'Tür' })]]))
  for (const part of ['2 reported mistakes', 'Tür', 'Plural looks wrong', 'question "Plural"', 'de-tuer', '2026-12-29', '2. gone']) expect(text).toContain(part)
})

it('reports stay until they are deleted one by one', async () => {
  const store = await LocalStore.open('reports')
  await store.report(report)
  await store.report({ ...report, id: 'r2' })
  await store.deleteReport('r1')
  expect((await store.reports()).map((r) => r.id)).toEqual(['r2'])
})
