import 'fake-indexeddb/auto'
import { expect, it } from 'vitest'
import { createSearch } from '../../src/content/repository.ts'
import { LocalStore } from '../../src/data/localStore.ts'
import { Outbox } from '../../src/data/outbox.ts'
import { attempt, corpusOf, noun } from './fixtures.ts'

it('SC-003: searches 2,500 words in under 150 ms', () => {
  const list = Array.from({ length: 2500 }, (_, i) => noun(`de-${i}`, i + 1, 1, { headword: `Wort${i}` }))
  const search = createSearch(list)
  const t = performance.now()
  expect(search('wort12').length).toBeGreaterThan(10)
  search('decision')
  expect((performance.now() - t) / 2).toBeLessThan(150)
})

it('SC-002: 1,000 queued answers sync without loss or doubles', async () => {
  const entries = Array.from({ length: 100 }, (_, i) => noun(`de-${i}`, i + 1, 1))
  const corpus = corpusOf([entries])
  const store = await LocalStore.open('perf')
  const box = await Outbox.open('perf')
  await store.load(corpus)
  await store.setLevel('A1', corpus)
  for (let i = 0; i < 1000; i++) {
    const { eventId: _e, seq: _s, deviceId: _d, ...e } = attempt({ entryId: `de-${i % 100}` })
    await box.enqueue(e)
  }
  expect(await box.drain(store)).toEqual({ sent: 1000, remaining: 0, error: null })
  expect(await store.attemptsSince(0)).toHaveLength(1000)
  expect((await store.load(corpus)).user.gateRevision).toBe(1001)
}, 30_000)
