import { openDB, type DBSchema, type IDBPDatabase } from 'idb'
import type { AttemptEvent, Snapshot } from '../engine/types.ts'
import { PermanentError, type CommitResult, type ProgressStore } from './store.ts'

export type NewEvent = Omit<AttemptEvent, 'seq' | 'eventId' | 'deviceId'>
interface Queued { seq?: number; event: Omit<AttemptEvent, 'seq'>; rejected: string | null }
interface Schema extends DBSchema {
  events: { key: number; value: Queued }
  meta: { key: string; value: unknown }
}
export interface DrainResult { sent: number; remaining: number; error: Error | null }

/** Answers waiting to be confirmed, plus the open round. One database per account. */
export class Outbox {
  private readonly db: IDBPDatabase<Schema>
  private running: Promise<DrainResult> | null = null
  private readonly name: string
  private constructor(db: IDBPDatabase<Schema>, name: string) { this.db = db; this.name = name }

  static async open(uid: string): Promise<Outbox> {
    const name = `wortanker-outbox-${uid}`
    return new Outbox(await openDB<Schema>(name, 1, {
      upgrade(d) { d.createObjectStore('events', { keyPath: 'seq', autoIncrement: true }); d.createObjectStore('meta') },
    }), name)
  }
  close() { this.db.close() }

  async deviceId(): Promise<string> {
    const tx = this.db.transaction('meta', 'readwrite')
    let id = await tx.store.get('deviceId') as string | undefined
    if (!id) await tx.store.put(id = crypto.randomUUID(), 'deviceId') // random, not a fingerprint
    await tx.done
    return id
  }

  /** Resolves once the answer is on disk. */
  async enqueue(e: NewEvent): Promise<AttemptEvent> {
    const event = { ...e, eventId: crypto.randomUUID(), deviceId: await this.deviceId() }
    const seq = await this.db.add('events', { event, rejected: null })
    return { ...event, seq }
  }

  private async all(rejected: boolean): Promise<AttemptEvent[]> {
    return (await this.db.getAll('events')).filter((q) => (q.rejected !== null) === rejected).map((q) => ({ ...q.event, seq: q.seq! }))
  }
  pending() { return this.all(false) }
  rejected() { return this.all(true) }

  /** Sends in order. Stops at the first temporary failure and keeps the rest. */
  drain(store: ProgressStore, onCommit: (r: CommitResult) => void = () => {}): Promise<DrainResult> {
    this.running ??= this.exclusive(() => this.run(store, onCommit)).finally(() => { this.running = null })
    return this.running
  }
  private exclusive<T>(work: () => Promise<T>): Promise<T> {
    const locks = globalThis.navigator?.locks
    return locks ? locks.request(this.name, work) as Promise<T> : work()
  }
  private async run(store: ProgressStore, onCommit: (r: CommitResult) => void): Promise<DrainResult> {
    let sent = 0
    for (;;) {
      const queue = await this.pending()
      if (queue.length === 0) return { sent, remaining: 0, error: null }
      for (const [i, event] of queue.entries()) {
        try {
          onCommit(await store.commitAttempt(event))
          await this.db.delete('events', event.seq) // if this is lost, the retry is a duplicate and changes nothing
          sent++
        } catch (err) {
          if (!(err instanceof PermanentError)) return { sent, remaining: queue.length - i, error: err as Error }
          const { seq, ...rest } = event
          await this.db.put('events', { seq, event: rest, rejected: err.message })
        }
      }
    }
  }

  async saveDraft(draft: unknown) { await this.db.put('meta', draft, 'draft') }
  async draft<T>(): Promise<T | null> { return ((await this.db.get('meta', 'draft')) as T | undefined) ?? null }
  async clearDraft() { await this.db.delete('meta', 'draft') }

  async setBackupAt(ms: number) { await this.db.put('meta', ms, 'backupAt') }
  async backupAt(): Promise<number | null> { return ((await this.db.get('meta', 'backupAt')) as number | undefined) ?? null }

  /** Last confirmed state, for starting offline. */
  async cache(s: Snapshot) { await this.db.put('meta', s, 'snapshot') }
  async cached(): Promise<Snapshot | null> { return ((await this.db.get('meta', 'snapshot')) as Snapshot | undefined) ?? null }

  /** Clears everything private on this device. */
  async purge() {
    const tx = this.db.transaction(['events', 'meta'], 'readwrite')
    tx.objectStore('events').clear()
    tx.objectStore('meta').clear()
    await tx.done
  }
}
