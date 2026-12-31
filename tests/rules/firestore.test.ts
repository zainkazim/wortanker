import { readFileSync } from 'node:fs'
import { assertFails, assertSucceeds, initializeTestEnvironment, type RulesTestEnvironment } from '@firebase/rules-unit-testing'
import { deleteDoc, disableNetwork, doc, getDoc, serverTimestamp, setDoc, updateDoc, type Firestore } from 'firebase/firestore'
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest'
import { FirestoreStore } from '../../src/data/firestoreStore.ts'
import type { AttemptEvent, FacetState } from '../../src/engine/types.ts'
import { attempt as anyAttempt, corpusOf, facet, H, noun, V } from '../unit/fixtures.ts'

let env: RulesTestEnvironment
const attempt = (over: Partial<AttemptEvent> = {}) => anyAttempt({ facetId: 'headword', templateId: 'headword.from-english', answer: 'die Entscheidung', ...over })
const corpus = corpusOf([[noun('de-a0', 1, 1, { requiredFacetIds: ['headword'] })], [noun('de-b0', 2, 2)]])
const dbFor = (uid: string) => env.authenticatedContext(uid).firestore() as unknown as Firestore
const storeFor = (uid = 'owner') => new FirestoreStore(dbFor(uid), uid)

beforeAll(async () => {
  env = await initializeTestEnvironment({ projectId: 'demo-wortanker', firestore: { host: '127.0.0.1', port: 8088, rules: readFileSync('firestore.rules', 'utf8') } })
})
afterAll(() => env.cleanup())
beforeEach(async () => {
  await env.clearFirestore()
  await env.withSecurityRulesDisabled((c) => setDoc(doc(c.firestore() as unknown as Firestore, 'allowlist/owner'), {}))
})
const begin = async (s: FirestoreStore) => { await s.load(corpus); await s.setLevel('A1', corpus) }
/** Writes a check state directly, to stand in for earlier days. */
const seed = (state: Partial<FacetState>) => env.withSecurityRulesDisabled((c) =>
  setDoc(doc(c.firestore() as unknown as Firestore, 'users/owner/words/de-a0'), {
    entryId: 'de-a0', batchId: 1, introducedAt: 1, revision: 1, facets: { headword: facet(state) }, lastChange: { kind: 'attempt', facetId: 'headword', eventId: 'x' },
  }))
const waiting = (hoursAgo: number) => ({
  status: 'awaiting_delay' as const, certifiedAt: null, dueAt: null, firstPass: { at: Date.now() - hoursAgo * H, sessionId: 's0', templateId: 'headword.from-meaning' },
})

describe('AC18: access', () => {
  it('refuses anonymous, other and unlisted accounts', async () => {
    await storeFor().load(corpus)
    const anon = env.unauthenticatedContext().firestore() as unknown as Firestore
    await assertFails(getDoc(doc(anon, 'users/owner')))
    await assertFails(getDoc(doc(dbFor('other'), 'users/owner')))
    await assertFails(storeFor('other').load(corpus))
    await assertFails(setDoc(doc(dbFor('owner'), 'allowlist/other'), {}))
    await assertFails(setDoc(doc(dbFor('owner'), 'content/x'), {}))
  })
  it('saved answers cannot be changed or removed', async () => {
    const s = storeFor(); await begin(s)
    const e = attempt(); await s.commitAttempt(e)
    const ref = doc(dbFor('owner'), `users/owner/attempts/${e.eventId}`)
    await assertFails(updateDoc(ref, { outcome: 'wrong' }))
    await assertFails(deleteDoc(ref))
  })
  it('refuses oversized, malformed and wrongly timed answers', async () => {
    const s = storeFor(); await begin(s)
    await assertFails(s.commitAttempt(attempt({ answer: 'x'.repeat(201) })))
    await assertFails(s.commitAttempt(attempt({ outcome: 'great' as never })))
    await assertFails(s.commitAttempt({ ...attempt(), extra: 1 } as never))
    const e = attempt()
    await assertFails(setDoc(doc(dbFor('owner'), `users/owner/attempts/${e.eventId}`), { ...e, confirmedAt: Date.now() - 24 * H, committedAtServer: serverTimestamp() }))
  })
  it('batches cannot be skipped, opened without a receipt, or closed', async () => {
    await begin(storeFor())
    const me = doc(dbFor('owner'), 'users/owner')
    await assertFails(updateDoc(me, { opened: [1, 2] }))
    await assertFails(updateDoc(me, { opened: [1, 5] }))
    await assertFails(updateDoc(me, { opened: [1, 7, 14] })) // one at a time
    await assertFails(updateDoc(me, { opened: [] }))
    await assertFails(updateDoc(me, { level: 'C2' }))
    await assertSucceeds(updateDoc(me, { level: 'A2', opened: [1, 7] })) // any level may be started
    await assertSucceeds(updateDoc(me, { 'settings.sessionMinutes': 30 }))
    await assertSucceeds(updateDoc(me, { tough: ['de-a0'] }))
    await assertFails(updateDoc(me, { tough: 'de-a0' }))
  })
})

describe('transactions', () => {
  it('AC14: a repeated event is applied once', async () => {
    const s = storeFor(); await begin(s)
    const e = attempt()
    expect((await s.commitAttempt(e)).duplicate).toBe(false)
    expect(await s.commitAttempt(e)).toMatchObject({ duplicate: true, gateRevision: 2 })
  })
  it('AC15: two devices on one word lose nothing', async () => {
    const [a, b] = [storeFor(), storeFor()]
    await begin(a); await b.load(corpus)
    const es = Array.from({ length: 6 }, (_, i) => attempt({ outcome: 'wrong', seq: i }))
    await Promise.all(es.map((e, i) => (i % 2 ? a : b).commitAttempt(e)))
    const snap = await a.load(corpus)
    expect(snap.user.gateRevision).toBe(7)
    expect(snap.words.get('de-a0')).toMatchObject({ revision: 6, facets: { headword: { errorCount: 6 } } })
  })
  it('certifies after the delay; the server refuses it earlier even if the client is wrong', async () => {
    const s = storeFor(); await begin(s)
    await seed(waiting(48))
    expect((await s.commitAttempt(attempt())).word.facets.headword!.status).toBe('certified')
    await seed(waiting(2))
    expect((await s.commitAttempt(attempt())).word.facets.headword!.status).toBe('awaiting_delay')
    const e = attempt()
    const forged = { entryId: 'de-a0', batchId: 1, introducedAt: 1, revision: 3, facets: { headword: facet() }, lastChange: { kind: 'attempt', facetId: 'headword', eventId: e.eventId } }
    await assertFails(setDoc(doc(dbFor('owner'), 'users/owner/words/de-a0'), forged))
  })
  it('AC10/AC17: two devices at the gate open one batch; an unlearned word stops it', async () => {
    const [a, b] = [storeFor(), storeFor()]
    await begin(a); await b.load(corpus)
    await seed(waiting(48))
    expect(await a.confirmGate(corpus, 0)).toMatchObject({ ok: false, blockers: [{ type: 'not_learned', count: 1 }] })
    await seed({ dueAt: Date.now() - H }) // a review that waits does not
    const r = await Promise.all([a.confirmGate(corpus, 0), b.confirmGate(corpus, 0)])
    expect(r.filter((x) => x.ok)).toHaveLength(1)
    expect((await a.load(corpus)).user.opened).toEqual([1, 2])
  })
})

it('AC20: with no connection every save fails instead of hanging', async () => {
  const db = dbFor('owner')
  const s = new FirestoreStore(db, 'owner', 500)
  const { user } = await s.load(corpus)
  await disableNetwork(db)
  await expect(s.saveSession({ id: 's1', startedAt: 1, endedAt: null, activeMs: 0, answered: 0, correct: 0 })).rejects.toThrow('No answer')
  await expect(s.saveSettings(user.settings)).rejects.toThrow('No answer')
  await expect(s.deleteAll(() => {})).rejects.toThrow('No answer')
})

describe('own data', () => {
  it('AC22: export is complete; AC21: migration resets the affected check', async () => {
    const s = storeFor(); await begin(s)
    await s.commitAttempt(attempt())
    await s.saveSession({ id: 's1', startedAt: 1, endedAt: null, activeMs: 5, answered: 1, correct: 1 })
    const d = await s.exportAll()
    expect([d.attempts.length, d.words.length, d.sessions.length]).toEqual([1, 1, 1])
    const next = { ...corpus, manifest: { ...corpus.manifest, corpusVersion: 'test-2', history: [V, 'test-2'], changes: [{ fromVersion: V, entryId: 'de-a0', facetIds: ['headword' as const], reason: 'x' }] } }
    expect(await s.migrate(next)).toBe(1)
    expect((await s.load(next)).words.get('de-a0')!.facets.headword!.status).toBe('needs_practice')
  })
  it('AC19: an interrupted deletion freezes writes, reports its stage and can finish', async () => {
    const s = storeFor(); await begin(s)
    await s.commitAttempt(attempt())
    const stages: string[] = []
    await expect(s.deleteAll((x) => { stages.push(x); if (x === 'words') throw new Error('cut off') })).rejects.toThrow('cut off')
    expect(stages).toEqual(['freeze', 'attempts', 'words'])
    expect(await s.deletionPending()).toBe(true)
    await assertFails(s.commitAttempt(attempt()))
    await s.deleteAll(() => {})
    await env.withSecurityRulesDisabled(async (c) => {
      const db = c.firestore() as unknown as Firestore
      for (const p of ['users/owner', 'users/owner/words/de-a0', 'users/owner/meta/clock']) expect((await getDoc(doc(db, p))).exists()).toBe(false)
    })
  })
})
