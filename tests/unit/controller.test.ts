import 'fake-indexeddb/auto'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { Controller } from '../../src/app/controller.ts'
import type { Backend } from '../../src/data/backend.ts'
import { LocalStore } from '../../src/data/localStore.ts'
import type { ProgressStore } from '../../src/data/store.ts'
import type { Corpus } from '../../src/engine/types.ts'
import { corpusOf, H, noun, T0, V } from './fixtures.ts'

/** Account mode with a server that can be cut off. */
let n = 0
let online = true
let hang = false
let now = T0
let corpus: Corpus
let uid = ''
let running: Controller[] = []
const serve = () => vi.stubGlobal('fetch', async (path: string) => {
  const m = corpus.manifest
  const body = path.endsWith('current.json') ? { corpusVersion: m.corpusVersion } : path.endsWith('manifest.json') ? m
    : [...corpus.entries.values()].filter((e) => path.endsWith(`batch-${e.batchId}.json`))
  return new Response(JSON.stringify(body))
})
const backend = (): Backend => ({
  kind: 'firebase',
  auth: { restore: async () => ({ uid, label: uid }), signIn: async () => {}, signOut: async () => {}, deleteAccount: async () => {} },
  openStore: async () => {
    const store = await LocalStore.open(`server-${uid}`, () => now)
    return new Proxy(store, {
      get: (t, k) => {
        const v = (t as unknown as Record<string | symbol, unknown>)[k]
        if (typeof v !== 'function') return v
        if (k === 'now') return () => now
        if (k === 'saveSession' && hang) return () => new Promise(() => {})
        return (...a: unknown[]) => (online ? (v as (...x: unknown[]) => unknown).apply(t, a) : Promise.reject(new Error('offline')))
      },
    }) as ProgressStore
  },
})
const boot = async () => { const c = new Controller(backend()); running.push(c); await c.start(); if (c.state.phase === 'ready' && !c.state.snapshot!.user.level) await c.setLevel('A1'); return c }
const right = async (c: Controller) => { await c.submit(c.state.draft!.active!.question.accepted[0]!) }
const toQuestion = async (c: Controller) => { await c.startRound('today'); while (!c.state.draft!.active) await c.continue() }

beforeEach(() => {
  uid = `user${++n}`; online = true; hang = false; now = T0
  corpus = corpusOf([[noun('de-a0', 1, 1), noun('de-a1', 2, 1, { headword: 'Wohnung' })]])
  corpus.manifest.batches[0]!.file = 'batch-1.json'
  serve()
})
afterEach(async () => { for (const c of running) await c.syncNow(); running = []; vi.unstubAllGlobals() })

it('AC16, AC20: starts offline from the last confirmed state, keeps answers, syncs on return', async () => {
  const a = await boot()
  await toQuestion(a)
  await right(a)
  await vi.waitFor(() => expect(a.state.pending).toHaveLength(0))
  await new Promise((r) => setTimeout(r, 2100)) // the confirmed state is cached after two quiet seconds

  online = false
  const b = await boot()
  expect(b.state).toMatchObject({ phase: 'ready' })
  expect(b.state.snapshot!.words.size).toBe(1)
  expect(b.state.draft!.active!.feedback).not.toBeNull() // same place in the round
  await b.continue()
  await right(b)
  await b.syncNow()
  expect(b.state).toMatchObject({ sync: 'waiting', pending: { length: 1 } })

  online = true
  await b.syncNow()
  expect(b.state).toMatchObject({ sync: 'synced', pending: { length: 0 } })
  expect(b.state.snapshot!.user.gateRevision).toBe(3) // the level, then two answers
})
it('a first start with no connection says so instead of showing empty progress', async () => {
  online = false
  expect((await boot()).state).toMatchObject({ phase: 'failed', error: 'offline', snapshot: null })
})
it('ending a session never waits for the server', async () => {
  const c = await boot()
  await toQuestion(c)
  hang = true
  await right(c)
  await c.endSession()
  expect(c.state.draft).toBeNull()
})
it('a tap on a card the moment it appears is not lost', async () => {
  const c = await boot()
  await c.startRound('today')
  const first = c.state.draft!.queue.length
  await new Promise<void>((done) => {
    const stop = c.subscribe(() => {
      if (c.state.draft!.queue.length !== first - 1) return
      stop()
      setTimeout(() => void c.continue().then(() => done()), 0)
    })
    void c.continue()
  })
  expect(c.state.draft!.queue.length).toBe(first - 2)
})
it('a double click neither doubles an answer nor skips a question', async () => {
  const c = await boot()
  await toQuestion(c)
  const left = c.state.draft!.queue.length
  await Promise.all([right(c), right(c)])
  await Promise.all([c.continue(), c.continue()])
  expect(c.state.draft!.session.answered).toBe(1)
  expect(c.state.draft!.queue).toHaveLength(left - 1)
})
it('AC19: signing out clears private data; the next account sees none of it', async () => {
  const c = await boot()
  await toQuestion(c)
  await right(c)
  await c.syncNow()
  await c.signOut()
  expect(c.state).toMatchObject({ phase: 'signed_out', snapshot: null, draft: null, pending: [] })
  online = false
  expect((await boot()).state.phase).toBe('failed') // nothing cached
  online = true
  uid = `other${n}`
  expect((await boot()).state.snapshot!.words.size).toBe(0)
})
it('AC21: a corrected word is reported on the next start, and the old round is closed', async () => {
  const c = await boot()
  await toQuestion(c)
  await right(c) // meaning of the first word
  await c.syncNow()
  const first = c.state.draft!.active!.question.entryId
  corpus = structuredClone(corpus)
  corpus.manifest = { ...corpus.manifest, corpusVersion: 'v2', history: [V, 'v2'], changes: [{ fromVersion: V, entryId: first, facetIds: ['meaning'], reason: 'typo' }] }
  const d = await boot()
  expect(d.state).toMatchObject({ corrected: 1, draft: null })
  expect(d.state.snapshot!.words.get(first)!.facets.meaning!.status).toBe('needs_practice')
})
it('a new Berlin day starts a new session, so the delayed check can count', async () => {
  const c = await boot()
  await toQuestion(c)
  const s1 = c.state.draft!.session.id
  while (c.state.draft!.queue.length) { if (c.state.draft!.active) await right(c); await c.continue() }
  await c.syncNow()
  now = T0 + 24 * H
  await c.startRound('today')
  expect(c.state.draft!.session.id).not.toBe(s1)
  await right(c)
  await c.syncNow()
  expect([...c.state.snapshot!.words.values()].flatMap((w) => Object.values(w.facets)).filter((f) => f.status === 'certified')).toHaveLength(1)
})
it('FR-212: an open round goes on the next day at the same question, and counts as a new session', async () => {
  const c = await boot()
  await toQuestion(c)
  await right(c)
  await c.continue()
  c.setInput('halb')
  await vi.waitFor(async () => expect((await c.state.draft)!.active!.input).toBe('halb'))
  await c.saveSession()
  const before = c.state.draft!
  now = T0 + 24 * H
  const d = await boot()
  const after = d.state.draft!
  expect(after.active!.question).toEqual(before.active!.question)
  expect([after.active!.input, after.queue, after.done]).toEqual(['halb', before.queue, before.done])
  expect(after.session.id).not.toBe(before.session.id)
  expect(after.session).toMatchObject({ startedAt: now, answered: 0 })
  expect((await boot()).state.draft!.session.id).toBe(after.session.id) // saved, so the next start is the same again
})
it('FR-221: a tough word stays marked, takes its turn, and a later stage records nothing', async () => {
  corpus = corpusOf([[noun('de-a0', 1, 1), noun('de-a1', 2, 1, { headword: 'Wohnung' })], [noun('de-b0', 3, 2, { headword: 'Rechnung' })]])
  corpus.manifest.batches.forEach((b, i) => { b.file = `batch-${i + 1}.json` })
  const c = await boot()
  for (const id of ['de-b0', 'de-a0', 'de-a1', 'de-a1']) await c.toggleTough(id)
  expect((await boot()).state.snapshot!.user.tough).toEqual(['de-a0', 'de-b0'])
  await c.toggleTough('de-a0')
  await c.startRound('tough')
  await c.continue()
  await right(c)
  expect(c.state.draft!.active!.feedback).toMatchObject({ outcome: 'correct', unrecorded: true })
  await c.syncNow()
  expect(c.state).toMatchObject({ pending: [], rejected: 0, saveFailed: false })
  expect(c.state.snapshot!.words.size).toBe(0)
  await c.continue()
  expect(c.state.draft!.queue).toHaveLength(0)
})
it('FR-221: practised words go to the back of the list', async () => {
  const words = Array.from({ length: 12 }, (_, i) => noun(`de-a${i}`, i + 1, 1))
  corpus = corpusOf([words]); corpus.manifest.batches[0]!.file = 'batch-1.json'
  const c = await boot()
  for (const w of [...words].reverse()) await c.toggleTough(w.id)
  await c.startRound('tough')
  expect(c.state.snapshot!.user.tough).toEqual([5, 6, 7, 8, 9, 10, 11, 0, 1, 2, 3, 4].map((i) => `de-a${i}`))
})
it('FR-221: a mark that could not be saved is not shown, and is reported', async () => {
  const c = await boot()
  online = false
  await c.toggleTough('de-a0')
  expect(c.state.saveFailed).toBe(true)
  expect(c.state.snapshot!.user.tough ?? []).toEqual([])
})
