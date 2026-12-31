import {
  collection, deleteDoc, doc, getDoc, getDocs, getDocFromServer, limit, orderBy, query, runTransaction, serverTimestamp, setDoc, updateDoc,
  where, writeBatch, type Firestore, type FirestoreError, type Transaction,
} from 'firebase/firestore'
import { getGateState } from '../engine/gate.ts'
import { activeBatchId, levelOfBatch } from '../engine/levels.ts'
import { migrateWord, pendingChanges } from '../engine/migrate.ts'
import { POLICY } from '../engine/policy.ts'
import type { AttemptEvent, ConfirmedAttempt, ContentReport, Corpus, GateReceipt, Level, SessionRecord, Settings, Snapshot, TonightSet, UserState, WordState } from '../engine/types.ts'
import { applyAttempt, newUser, openedIds, withBatch, withLevel, type CommitResult, type DeleteStage, type ExportData, type GateResult, type ProgressStore } from './store.ts'

type Sub = 'words' | 'attempts' | 'sessions' | 'tonight' | 'gates' | 'reports' | 'meta'
type UserDoc = UserState & { deleting: boolean }
const strip = ({ deleting: _, ...u }: UserDoc): UserState => u

/** Account sync. Every state change is a transaction, so devices never overwrite each other. */
export class FirestoreStore implements ProgressStore {
  private offset = 0
  private readonly db: Firestore
  private readonly uid: string
  private readonly timeoutMs: number
  constructor(db: Firestore, uid: string, timeoutMs = 10_000) { this.db = db; this.uid = uid; this.timeoutMs = timeoutMs }

  private me() { return doc(this.db, 'users', this.uid) }
  private sub(name: Sub) { return collection(this.db, 'users', this.uid, name) }
  private item(name: Sub, id: string) { return doc(this.db, 'users', this.uid, name, id) }
  now() { return Date.now() + this.offset }

  /** Offline, a plain Firestore write never settles. Fail instead, so no screen waits forever. */
  private async confirmed(write: Promise<void>): Promise<void> {
    let timer: ReturnType<typeof setTimeout> | undefined
    const late = new Promise<never>((_, reject) => { timer = setTimeout(() => reject(new Error('No answer from the server.')), this.timeoutMs) })
    try { await Promise.race([write, late]) } finally { clearTimeout(timer) }
  }

  /**
   * Measures the server clock. A transaction cannot read its own server timestamp,
   * so confirmed times use this estimate and the rules reject any that is off by over two minutes.
   */
  async syncClock() {
    const before = Date.now()
    await this.confirmed(setDoc(this.item('meta', 'clock'), { at: serverTimestamp() }))
    const after = Date.now()
    const snap = await getDocFromServer(this.item('meta', 'clock'))
    this.offset = snap.data()!.at.toMillis() - Math.round((before + after) / 2)
  }

  /**
   * When devices collide, the rules may judge the slower one against the newer record and answer
   * "permission denied", which the SDK does not retry. Try again only if the record really moved on.
   */
  private async contended<T>(body: (tx: Transaction, seen: (revision: number) => void) => Promise<T>): Promise<T> {
    for (let tries = 1; ; tries++) {
      let revision = -1
      try {
        return await runTransaction(this.db, (tx) => body(tx, (r) => { revision = r }))
      } catch (err) {
        if ((err as FirestoreError).code !== 'permission-denied' || revision < 0 || tries >= 20) throw err
        const current = await getDocFromServer(this.me())
        if (current.data()?.gateRevision === revision) throw err
      }
    }
  }

  async load(corpus: Corpus): Promise<Snapshot> {
    const user = await runTransaction(this.db, async (tx) => {
      const snap = await tx.get(this.me())
      if (snap.exists()) return snap.data() as UserDoc
      const fresh: UserDoc = { ...newUser(corpus), deleting: false }
      tx.set(this.me(), fresh)
      return fresh
    })
    await this.syncClock()
    const words = await getDocs(this.sub('words'))
    return { user: strip(user), words: new Map(words.docs.map((d) => [d.id, toWord(d.data())])) }
  }

  commitAttempt(e: AttemptEvent): Promise<CommitResult> {
    return this.contended(async (tx, seen) => {
      const [attempt, userSnap, wordSnap] = await Promise.all([
        tx.get(this.item('attempts', e.eventId)), tx.get(this.me()), tx.get(this.item('words', e.entryId)),
      ])
      if (!userSnap.exists()) throw new Error('No profile.')
      const user = userSnap.data() as UserDoc
      seen(user.gateRevision)
      const word = wordSnap.exists() ? toWord(wordSnap.data()) : undefined
      if (attempt.exists()) return { duplicate: true, word: word!, gateRevision: user.gateRevision }
      const at = this.now()
      const next = applyAttempt(strip(user), word, e, at)
      tx.set(this.item('attempts', e.eventId), { ...e, confirmedAt: at, committedAtServer: serverTimestamp() })
      tx.set(this.item('words', e.entryId), { ...next.word, lastChange: { kind: 'attempt', facetId: e.facetId, eventId: e.eventId } })
      tx.update(this.me(), { gateRevision: next.user.gateRevision })
      return { duplicate: false, word: next.word, gateRevision: next.user.gateRevision }
    })
  }

  confirmGate(corpus: Corpus, pending: number): Promise<GateResult> {
    return this.contended(async (tx, seen): Promise<GateResult> => {
      const user = strip((await tx.get(this.me())).data() as UserDoc)
      seen(user.gateRevision)
      const snaps = await Promise.all(openedIds(corpus, user.opened).map((id) => tx.get(this.item('words', id))))
      const words = new Map(snaps.filter((s) => s.exists()).map((s) => [s.id, toWord(s.data()!)]))
      const at = this.now()
      const state = getGateState({ user, words }, corpus, pending)
      if (state.kind !== 'unlockable') return { ok: false, blockers: state.kind === 'locked' ? state.blockers : [] }
      const receipt: GateReceipt = {
        id: `batch-${state.nextBatch}`, corpusVersion: corpus.manifest.corpusVersion, policyVersion: POLICY.version,
        previousBatch: activeBatchId(user, corpus.manifest)!, nextBatch: state.nextBatch, revision: user.gateRevision + 1, evaluatedAt: at,
      }
      tx.set(this.item('gates', receipt.id), receipt)
      const { level, opened, gateRevision } = withBatch(user, state.nextBatch, levelOfBatch(corpus.manifest, state.nextBatch).level)
      tx.update(this.me(), { level, opened, gateRevision })
      return { ok: true, receipt }
    })
  }

  setLevel(level: Level, corpus: Corpus): Promise<UserState> {
    return this.contended(async (tx, seen) => {
      const user = strip((await tx.get(this.me())).data() as UserDoc)
      seen(user.gateRevision)
      const next = withLevel(user, level, corpus)
      tx.update(this.me(), { level: next.level, opened: next.opened, gateRevision: next.gateRevision })
      return next
    })
  }

  async migrate(corpus: Corpus): Promise<number> {
    const user = (await getDoc(this.me())).data() as UserDoc | undefined
    const to = corpus.manifest.corpusVersion
    if (!user || user.corpusVersion === to) return 0
    const changes = pendingChanges(corpus.manifest, user.corpusVersion)
    let changed = 0
    for (const id of new Set(changes.map((c) => c.entryId))) {
      changed += await runTransaction(this.db, async (tx) => {
        const snap = await tx.get(this.item('words', id))
        const next = snap.exists() ? migrateWord(toWord(snap.data()), changes, to, this.now()) : null
        if (next) tx.set(this.item('words', id), { ...next, lastChange: { kind: 'migration', facetId: '', eventId: '' } })
        return next ? 1 : 0
      })
    }
    // Last, so an interrupted migration runs again.
    await runTransaction(this.db, async (tx) => {
      const u = (await tx.get(this.me())).data() as UserDoc
      tx.update(this.me(), { corpusVersion: to, policyVersion: POLICY.version, gateRevision: u.gateRevision + 1 })
    })
    return changed
  }

  async attemptsSince(ms: number) {
    const s = await getDocs(query(this.sub('attempts'), where('confirmedAt', '>=', ms), orderBy('confirmedAt')))
    return s.docs.map((d) => toAttempt(d.data()))
  }
  private async list<T>(name: Sub): Promise<T[]> { return (await getDocs(this.sub(name))).docs.map((d) => d.data() as T) }
  async saveSession(s: SessionRecord) { await this.confirmed(setDoc(this.item('sessions', s.id), s)) }
  async sessions() {
    return (await getDocs(query(this.sub('sessions'), orderBy('startedAt', 'desc'), limit(60)))).docs.map((d) => d.data() as SessionRecord)
  }
  async saveTonight(s: TonightSet) { await this.confirmed(setDoc(this.item('tonight', s.dateKey), s)) }
  async tonight(dateKey: string) { const s = await getDoc(this.item('tonight', dateKey)); return s.exists() ? s.data() as TonightSet : null }
  async saveSettings(settings: Settings) { await this.confirmed(updateDoc(this.me(), { settings })) }
  async saveTough(tough: string[]) { await this.confirmed(updateDoc(this.me(), { tough })) }
  async report(r: ContentReport) { await this.confirmed(setDoc(this.item('reports', r.id), r)) }
  reports() { return this.list<ContentReport>('reports') }

  async exportAll(): Promise<ExportData> {
    const user = strip((await getDoc(this.me())).data() as UserDoc)
    const words = await getDocs(this.sub('words'))
    return {
      format: 'wortanker-export', formatVersion: 1, exportedAt: new Date(this.now()).toISOString(),
      corpusVersion: user.corpusVersion, policyVersion: user.policyVersion, policy: POLICY, user,
      words: words.docs.map((d) => toWord(d.data())), attempts: await this.attemptsSince(0),
      sessions: await this.list('sessions'), tonight: await this.list('tonight'), gates: await this.list('gates'), reports: await this.list('reports'),
    }
  }

  async deleteAll(onStage: (s: DeleteStage) => void) {
    onStage('freeze')
    await this.confirmed(updateDoc(this.me(), { deleting: true })) // rules now refuse new answers
    for (const name of ['attempts', 'words', 'sessions', 'tonight', 'gates', 'reports', 'meta'] as const) {
      onStage(name)
      for (;;) {
        const part = await getDocs(query(this.sub(name), limit(200)))
        if (part.empty) break
        const batch = writeBatch(this.db)
        part.docs.forEach((d) => batch.delete(d.ref))
        await this.confirmed(batch.commit())
      }
    }
    onStage('profile')
    await this.confirmed(deleteDoc(this.me()))
  }
  async deletionPending() { return (await getDoc(this.me())).data()?.deleting === true }
}

function toWord(d: Record<string, unknown>): WordState { const { lastChange: _, ...w } = d; return w as unknown as WordState }
function toAttempt(d: Record<string, unknown>): ConfirmedAttempt { const { committedAtServer: _, ...a } = d; return a as unknown as ConfirmedAttempt }
