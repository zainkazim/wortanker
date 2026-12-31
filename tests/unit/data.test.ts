import 'fake-indexeddb/auto'
import { beforeEach, describe, expect, it } from 'vitest'
import { LocalStore } from '../../src/data/localStore.ts'
import { Outbox, type NewEvent } from '../../src/data/outbox.ts'
import { withPending, type ProgressStore } from '../../src/data/store.ts'
import { parseBackup } from '../../src/data/backup.ts'
import { getGateState } from '../../src/engine/gate.ts'
import type { AttemptEvent } from '../../src/engine/types.ts'
import { attempt as anyAttempt, corpusOf, H, noun, T0, V } from './fixtures.ts'

const attempt = (over: Partial<AttemptEvent> = {}) => anyAttempt({ facetId: 'headword', templateId: 'headword.from-english', answer: 'die Entscheidung', ...over })
const corpus = corpusOf([[noun('de-a0', 1, 1, { requiredFacetIds: ['headword'] })], [noun('de-b0', 2, 2)]])
let now = T0
let n = 0
let store: LocalStore
let box: Outbox
beforeEach(async () => {
  now = T0
  n++
  store = await LocalStore.open(`s${n}`, () => now)
  box = await Outbox.open(`u${n}`)
  await store.load(corpus)
  await store.setLevel('A1', corpus)
})
const ev = (over: Partial<NewEvent> = {}): NewEvent => {
  const { eventId: _e, seq: _s, deviceId: _d, ...rest } = attempt()
  return { ...rest, ...over }
}
/** A store that can be cut off, before or after the write lands. */
const flaky = (mode: { fail: 'before' | 'after' | null }): ProgressStore => new Proxy(store, {
  get(target, key) {
    if (key !== 'commitAttempt') return (target as never)[key]
    return async (e: Parameters<LocalStore['commitAttempt']>[0]) => {
      if (mode.fail === 'before') throw new Error('offline')
      const r = await target.commitAttempt(e)
      if (mode.fail === 'after') throw new Error('connection lost')
      return r
    }
  },
})
const second = { sessionId: 's2', templateId: 'headword.from-meaning' }
const pass = async () => {
  await store.commitAttempt(attempt())
  now = T0 + 24 * H
  await store.commitAttempt(attempt(second))
}

describe('answers survive', () => {
  it('AC14: the same event twice changes state once', async () => {
    const e = attempt()
    expect((await store.commitAttempt(e)).duplicate).toBe(false)
    now += H
    expect(await store.commitAttempt(e)).toMatchObject({ duplicate: true, gateRevision: 2, word: { revision: 1 } })
    expect(await store.attemptsSince(0)).toHaveLength(1)
  })
  it('AC14/AC20: a write that lands but loses its reply is not doubled', async () => {
    const mode = { fail: 'after' as 'after' | null }
    await box.enqueue(ev())
    expect(await box.drain(flaky(mode))).toMatchObject({ remaining: 1, error: { message: 'connection lost' } })
    mode.fail = null
    expect(await box.drain(flaky(mode))).toMatchObject({ sent: 1, remaining: 0 })
    expect(await store.attemptsSince(0)).toHaveLength(1)
  })
  it('AC16: offline answers stay pending, block the gate and gain no time', async () => {
    const mode = { fail: 'before' as 'before' | null }
    await box.enqueue(ev({ observedAt: T0 }))
    await box.enqueue(ev({ ...second, observedAt: T0 + 24 * H }))
    now = T0 + 24 * H
    await box.drain(flaky(mode))
    const waiting = await box.pending()
    expect(waiting).toHaveLength(2)
    expect(await store.confirmGate(corpus, waiting.length)).toMatchObject({ ok: false, blockers: [{ type: 'pending_sync', count: 2 }, { type: 'not_met' }, { type: 'not_learned' }] })
    mode.fail = null
    await box.drain(flaky(mode))
    const snap = await store.load(corpus)
    expect(snap.words.get('de-a0')!.facets.headword).toMatchObject({ status: 'awaiting_delay', firstPass: { at: now } })
  })
  it('replays in order', async () => {
    for (const a of ['der', 'das', 'die']) await box.enqueue(ev({ answer: a }))
    await Promise.all([box.drain(store), box.drain(store)]) // a second call joins the first
    const saved = (await store.attemptsSince(0)).sort((a, b) => a.seq - b.seq)
    expect(saved.map((a) => a.answer)).toEqual(['der', 'das', 'die'])
  })
  it('pending answers survive a restart', async () => {
    await box.enqueue(ev())
    box.close()
    expect(await (await Outbox.open(`u${n}`)).pending()).toHaveLength(1)
  })
  it('AC11: an answer for a locked batch is refused, set aside, and does not block the queue', async () => {
    await box.enqueue(ev({ entryId: 'de-b0', batchId: 2 }))
    await box.enqueue(ev())
    expect(await box.drain(store)).toMatchObject({ sent: 1, remaining: 0 })
    expect(await box.rejected()).toHaveLength(1)
    expect((await store.load(corpus)).words.has('de-b0')).toBe(false)
  })
  it('AC15: two devices on one word keep both answers', async () => {
    const other = await LocalStore.open(`s${n}`, () => now)
    await Promise.all([store.commitAttempt(attempt()), other.commitAttempt(attempt({ facetId: 'plural', templateId: 'plural.from-singular' }))])
    expect(Object.keys((await store.load(corpus)).words.get('de-a0')!.facets).sort()).toEqual(['headword', 'plural'])
  })
  it('pending answers guide planning without touching confirmed state', async () => {
    const snap = await store.load(corpus)
    const view = withPending(snap, [attempt()], now)
    expect(view.words.get('de-a0')!.facets.headword!.status).toBe('awaiting_delay')
    expect(snap.words.size).toBe(0)
    expect(getGateState(snap, corpus, 1).kind).toBe('locked')
  })
})

describe('gate transaction', () => {
  it('AC10/AC17: two devices open one batch, once', async () => {
    await pass()
    const other = await LocalStore.open(`s${n}`, () => now)
    const r = await Promise.all([store.confirmGate(corpus, 0), other.confirmGate(corpus, 0)])
    expect(r.filter((x) => x.ok)).toHaveLength(1)
    expect((await store.load(corpus)).user.opened).toEqual([1, 2])
  })
  it('AC17: a word forgotten at the same moment stops the gate', async () => {
    await pass()
    now += 4 * 24 * H
    await store.commitAttempt(attempt({ outcome: 'wrong' }))
    expect((await store.confirmGate(corpus, 0)).ok).toBe(false)
  })
})

it('a learner from before levels existed keeps every result', async () => {
  const name = `old${n}`
  const old = await LocalStore.open(name, () => now)
  await old.load(corpus); await old.setLevel('A1', corpus)
  await old.commitAttempt(attempt())
  // Put the profile back into its old shape.
  const db = (old as unknown as { db: { get(s: string, k: string): Promise<Record<string, unknown>>; put(s: string, v: unknown, k: string): Promise<unknown> } }).db
  const { level: _l, opened: _o, ...rest } = await db.get('user', 'me')
  await db.put('user', { ...rest, introducedThrough: 1 }, 'me')

  const next = { ...corpus, manifest: { ...corpus.manifest, corpusVersion: 'test-2', history: [V, 'test-2'] } }
  const snap = await old.load(next)
  expect(snap.user).toMatchObject({ level: null, opened: [1] })
  await old.commitAttempt(attempt({ outcome: 'wrong' })) // an unsent answer still goes in
  await old.migrate(next)
  await old.setLevel('A1', next)
  const after = await old.load(next)
  expect(after.user).toMatchObject({ level: 'A1', opened: [1], corpusVersion: 'test-2' })
  expect(after.words.get('de-a0')!.facets.headword).toMatchObject({ errorCount: 1 })
})

describe('own data', () => {
  it('AC21: a content update migrates once', async () => {
    await pass()
    const next = structuredClone(corpus)
    next.manifest = { ...next.manifest, corpusVersion: 'test-2', history: [V, 'test-2'], changes: [{ fromVersion: V, entryId: 'de-a0', facetIds: ['headword'], reason: 'x' }] }
    expect(await store.migrate(next)).toBe(1)
    expect(await store.migrate(next)).toBe(0)
    const snap = await store.load(next)
    expect(snap.user.corpusVersion).toBe('test-2')
    expect(snap.words.get('de-a0')!.facets.headword!.status).toBe('needs_practice')
    expect(await store.attemptsSince(0)).toHaveLength(2)
  })
  it('AC22: export holds versions and every confirmed record', async () => {
    await pass()
    await store.confirmGate(corpus, 0)
    const d = await store.exportAll()
    expect(d).toMatchObject({ formatVersion: 1, corpusVersion: V, user: { level: 'A1', opened: [1, 2] } })
    expect([d.attempts.length, d.words.length, d.gates.length]).toEqual([2, 1, 1])
  })
  it('AC19: purge and delete leave nothing behind', async () => {
    await pass()
    await box.enqueue(ev())
    await box.saveDraft({ x: 1 })
    await box.purge()
    expect([await box.pending(), await box.draft()]).toEqual([[], null])
    await store.deleteAll(() => {})
    expect((await store.load(corpus)).words.size).toBe(0)
  })
})

describe('FR-203: backup moves to another device', () => {
  const phone = () => LocalStore.open(`phone${n}`, () => now)
  it('restores every result and replaces what was there', async () => {
    await pass()
    await store.saveTough(['de-a0'])
    const file = JSON.stringify(await store.exportAll())
    const p = await phone()
    await p.load(corpus); await p.setLevel('A1', corpus)
    await p.commitAttempt(attempt({ outcome: 'wrong' }))
    await p.restore(parseBackup(file, corpus))
    const { exportedAt: _a, ...got } = await p.exportAll()
    const { exportedAt: _b, ...want } = JSON.parse(file)
    expect(got).toEqual(want)
  })
  it('refuses other files, damaged backups and newer word lists, and says why', async () => {
    await pass()
    const good = await store.exportAll()
    const bad = (change: (d: typeof good) => void) => { const d = structuredClone(good); change(d); return () => parseBackup(JSON.stringify(d), corpus) }
    expect(() => parseBackup('hello', corpus)).toThrow('not a Wortanker backup')
    expect(() => parseBackup('{}', corpus)).toThrow('not a Wortanker backup')
    expect(bad((d) => { d.corpusVersion = 'later' })).toThrow('newer word list')
    expect(bad((d) => { d.words[0]!.facets.headword!.status = 'x' as never })).toThrow('damaged')
    expect(bad((d) => { delete (d as Partial<typeof d>).attempts })).toThrow('damaged')
    expect(bad((d) => { d.user.tough = [1] as never })).toThrow('damaged')
    expect(bad(() => {})).not.toThrow()
  })
  it('a restore that fails half way changes nothing', async () => {
    await pass()
    const before = await store.load(corpus)
    const d = structuredClone(await store.exportAll())
    ;(d.reports as unknown[]).push({ noKey: true })
    await expect(store.restore(d)).rejects.toThrow()
    expect(await store.load(corpus)).toEqual(before)
  })
})
