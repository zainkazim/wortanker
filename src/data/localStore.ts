import { openDB, type DBSchema, type IDBPDatabase } from 'idb'
import { getGateState } from '../engine/gate.ts'
import { activeBatchId, levelOfBatch, upgradeUser } from '../engine/levels.ts'
import { migrateWord, pendingChanges } from '../engine/migrate.ts'
import { POLICY } from '../engine/policy.ts'
import type { AttemptEvent, ConfirmedAttempt, ContentReport, Corpus, GateReceipt, Level, SessionRecord, Settings, Snapshot, TonightSet, UserState, WordState } from '../engine/types.ts'
import { applyAttempt, newUser, withBatch, withLevel, type CommitResult, type DeleteStage, type ExportData, type GateResult, type ProgressStore } from './store.ts'

interface Schema extends DBSchema {
  user: { key: string; value: UserState }
  words: { key: string; value: WordState }
  attempts: { key: string; value: ConfirmedAttempt; indexes: { confirmedAt: number } }
  sessions: { key: string; value: SessionRecord }
  tonight: { key: string; value: TonightSet }
  gates: { key: string; value: GateReceipt }
  reports: { key: string; value: ContentReport }
}
const ME = 'me'

/** Keeps the record in this browser. IndexedDB transactions serialise tabs; the device clock is the only clock. */
export class LocalStore implements ProgressStore {
  private readonly db: IDBPDatabase<Schema>
  private readonly clock: () => number
  private constructor(db: IDBPDatabase<Schema>, clock: () => number) { this.db = db; this.clock = clock }

  static async open(name = 'wortanker-local', clock: () => number = () => Date.now()): Promise<LocalStore> {
    const db = await openDB<Schema>(name, 1, {
      upgrade(d) {
        d.createObjectStore('user')
        d.createObjectStore('words', { keyPath: 'entryId' })
        d.createObjectStore('attempts', { keyPath: 'eventId' }).createIndex('confirmedAt', 'confirmedAt')
        d.createObjectStore('sessions', { keyPath: 'id' })
        d.createObjectStore('tonight', { keyPath: 'dateKey' })
        d.createObjectStore('gates', { keyPath: 'id' })
        d.createObjectStore('reports', { keyPath: 'id' })
      },
    })
    return new LocalStore(db, clock)
  }
  close() { this.db.close() }
  now() { return this.clock() }

  async load(corpus: Corpus): Promise<Snapshot> {
    const tx = this.db.transaction(['user', 'words'], 'readwrite')
    let user = await tx.objectStore('user').get(ME)
    if (!user) await tx.objectStore('user').put(user = newUser(corpus), ME)
    else if (!user.opened) await tx.objectStore('user').put(user = upgradeUser(user), ME)
    const words = await tx.objectStore('words').getAll()
    await tx.done
    return { user, words: new Map(words.map((w) => [w.entryId, w])) }
  }

  async commitAttempt(e: AttemptEvent): Promise<CommitResult> {
    const tx = this.db.transaction(['user', 'words', 'attempts'], 'readwrite')
    const done = tx.done.catch(() => {}) // an abort is reported by the throw below
    try {
      const user = await tx.objectStore('user').get(ME)
      if (!user) throw new Error('No profile.')
      const word = await tx.objectStore('words').get(e.entryId)
      if (await tx.objectStore('attempts').get(e.eventId)) return { duplicate: true, word: word!, gateRevision: user.gateRevision }
      const at = this.clock()
      const next = applyAttempt(user, word, e, at)
      tx.objectStore('attempts').add({ ...e, confirmedAt: at })
      tx.objectStore('words').put(next.word)
      tx.objectStore('user').put(next.user, ME)
      await tx.done
      return { duplicate: false, word: next.word, gateRevision: next.user.gateRevision }
    } catch (err) {
      try { tx.abort() } catch { /* already finished */ }
      await done
      throw err
    }
  }

  async confirmGate(corpus: Corpus, pending: number): Promise<GateResult> {
    const tx = this.db.transaction(['user', 'words', 'gates'], 'readwrite')
    const user = (await tx.objectStore('user').get(ME))!
    const words = await tx.objectStore('words').getAll()
    const at = this.clock()
    const state = getGateState({ user, words: new Map(words.map((w) => [w.entryId, w])) }, corpus, pending)
    if (state.kind !== 'unlockable') { await tx.done; return { ok: false, blockers: state.kind === 'locked' ? state.blockers : [] } }
    const receipt: GateReceipt = {
      id: `batch-${state.nextBatch}`, corpusVersion: corpus.manifest.corpusVersion, policyVersion: POLICY.version,
      previousBatch: activeBatchId(user, corpus.manifest)!, nextBatch: state.nextBatch, revision: user.gateRevision + 1, evaluatedAt: at,
    }
    tx.objectStore('gates').add(receipt)
    tx.objectStore('user').put(withBatch(user, state.nextBatch, levelOfBatch(corpus.manifest, state.nextBatch).level), ME)
    await tx.done
    return { ok: true, receipt }
  }

  async setLevel(level: Level, corpus: Corpus): Promise<UserState> {
    const tx = this.db.transaction('user', 'readwrite')
    const user = withLevel((await tx.store.get(ME))!, level, corpus)
    await tx.store.put(user, ME)
    await tx.done
    return user
  }

  async migrate(corpus: Corpus): Promise<number> {
    const tx = this.db.transaction(['user', 'words'], 'readwrite')
    const user = await tx.objectStore('user').get(ME)
    const to = corpus.manifest.corpusVersion
    let changed = 0
    if (user && user.corpusVersion !== to) {
      const changes = pendingChanges(corpus.manifest, user.corpusVersion)
      for (const w of await tx.objectStore('words').getAll()) {
        const next = migrateWord(w, changes, to, this.clock())
        if (next) { tx.objectStore('words').put(next); changed++ }
      }
      tx.objectStore('user').put({ ...user, corpusVersion: to, policyVersion: POLICY.version, gateRevision: user.gateRevision + 1 }, ME)
    }
    await tx.done
    return changed
  }

  attemptsSince(ms: number) { return this.db.getAllFromIndex('attempts', 'confirmedAt', IDBKeyRange.lowerBound(ms)) }
  async saveSession(s: SessionRecord) { await this.db.put('sessions', s) }
  sessions() { return this.db.getAll('sessions') }
  async saveTonight(s: TonightSet) { await this.db.put('tonight', s) }
  async tonight(dateKey: string) { return (await this.db.get('tonight', dateKey)) ?? null }
  private async patchUser(patch: Partial<UserState>) {
    const tx = this.db.transaction('user', 'readwrite')
    const user = await tx.store.get(ME)
    if (user) await tx.store.put({ ...user, ...patch }, ME)
    await tx.done
  }
  async saveSettings(settings: Settings) { await this.patchUser({ settings }) }
  async saveTough(tough: string[]) { await this.patchUser({ tough }) }
  async report(r: ContentReport) { await this.db.put('reports', r) }
  reports() { return this.db.getAll('reports') }
  async deleteReport(id: string) { await this.db.delete('reports', id) }

  async exportAll(): Promise<ExportData> {
    const user = (await this.db.get('user', ME))!
    return {
      format: 'wortanker-export', formatVersion: 1, exportedAt: new Date(this.clock()).toISOString(),
      corpusVersion: user.corpusVersion, policyVersion: user.policyVersion, policy: POLICY, user,
      words: await this.db.getAll('words'), attempts: await this.db.getAllFromIndex('attempts', 'confirmedAt'),
      sessions: await this.db.getAll('sessions'), tonight: await this.db.getAll('tonight'),
      gates: await this.db.getAll('gates'), reports: await this.db.getAll('reports'),
    }
  }

  async restore(d: ExportData) {
    const names = ['user', 'words', 'attempts', 'sessions', 'tonight', 'gates', 'reports'] as const
    const tx = this.db.transaction(names, 'readwrite')
    const writes: Promise<unknown>[] = []
    try {
      for (const n of names) writes.push(tx.objectStore(n).clear())
      writes.push(tx.objectStore('user').put(d.user, ME))
      for (const x of d.words) writes.push(tx.objectStore('words').put(x))
      for (const x of d.attempts) writes.push(tx.objectStore('attempts').put(x))
      for (const x of d.sessions) writes.push(tx.objectStore('sessions').put(x))
      for (const x of d.tonight) writes.push(tx.objectStore('tonight').put(x))
      for (const x of d.gates) writes.push(tx.objectStore('gates').put(x))
      for (const x of d.reports) writes.push(tx.objectStore('reports').put(x))
      await Promise.all([...writes, tx.done])
    } catch (err) {
      try { tx.abort() } catch { /* already ended */ }
      await Promise.allSettled([...writes, tx.done])
      throw err
    }
  }

  async deleteAll(onStage: (s: DeleteStage) => void) {
    onStage('profile')
    const names = ['user', 'words', 'attempts', 'sessions', 'tonight', 'gates', 'reports'] as const
    const tx = this.db.transaction(names, 'readwrite') // all or nothing
    for (const n of names) tx.objectStore(n).clear()
    await tx.done
  }
  async deletionPending() { return false }
}
