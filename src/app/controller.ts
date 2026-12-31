import { createSearch, loadCorpus } from '../content/repository.ts'
import type { Account, Backend } from '../data/backend.ts'
import { parseBackup } from '../data/backup.ts'
import { Outbox } from '../data/outbox.ts'
import { withPending, type DeleteStage, type GateResult, type ProgressStore } from '../data/store.ts'
import { evaluate, type Evaluation } from '../engine/evaluate.ts'
import { comesBack, nextTemplate, planOptionalPractice, planRound, planTonight, planTough, requeue, type RoundItem } from '../engine/planner.ts'
import { POLICY } from '../engine/policy.ts'
import { buildQuestion, type Question } from '../engine/questions.ts'
import { displayStatus, reduceFacet } from '../engine/reducer.ts'
import { berlinDate } from '../engine/time.ts'
import type { Assistance, AttemptEvent, ConfirmedAttempt, ContentReport, Corpus, FacetDisplay, FacetId, FacetState, Level, SessionRecord, Settings, Snapshot, TonightSet } from '../engine/types.ts'

export type RoundKind = 'today' | 'tonight' | 'extra' | 'tough'
export interface Feedback extends Evaluation { before: FacetDisplay; after: FacetDisplay; state: FacetState; practiceOnly: boolean; /** Its stage is not open yet, so nothing was recorded. */ unrecorded?: boolean }
export interface ActiveQuestion { question: Question; assistance: Assistance[]; input: string; feedback: Feedback | null }
/** The open sitting. Saved after every step, so refresh and Back return to the same place. */
export interface Draft {
  session: SessionRecord
  corpusVersion: string
  kind: RoundKind
  queue: RoundItem[]
  done: number
  active: ActiveQuestion | null
}
export type SyncState = 'synced' | 'syncing' | 'waiting'
export interface AppState {
  phase: 'loading' | 'signed_out' | 'deletion_pending' | 'ready' | 'failed'
  error: string | null
  account: Account | null
  corpus: Corpus | null
  /** Confirmed only. */
  snapshot: Snapshot | null
  pending: AttemptEvent[]
  rejected: number
  sync: SyncState
  lastSyncAt: number | null
  draft: Draft | null
  todayAttempts: ConfirmedAttempt[]
  sessions: SessionRecord[]
  tonight: TonightSet | null
  corrected: number
  /** Set when the phone could not save. Nothing on screen may pretend otherwise. */
  saveFailed: boolean
  backupAt: number | null
}

const initial: AppState = {
  phase: 'loading', error: null, account: null, corpus: null, snapshot: null, pending: [], rejected: 0, sync: 'synced', lastSyncAt: null,
  draft: null, todayAttempts: [], sessions: [], tonight: null, corrected: 0, saveFailed: false, backupAt: null,
}

/** Connects the pure engine, the outbox and the store. Holds no learning rules itself. */
export class Controller {
  state = initial
  search: ReturnType<typeof createSearch> = () => []
  readonly backend: Backend
  private store: ProgressStore | null = null
  private outbox: Outbox | null = null
  private fromCache = false
  private readonly listeners = new Set<() => void>()
  private cacheTimer: ReturnType<typeof setTimeout> | undefined
  private unsavedMs = 0
  private stepping = false

  constructor(backend: Backend) { this.backend = backend }
  subscribe = (fn: () => void) => { this.listeners.add(fn); return () => { this.listeners.delete(fn) } }
  getState = () => this.state
  private set(patch: Partial<AppState>) { this.state = { ...this.state, ...patch }; this.listeners.forEach((f) => f()) }
  now = () => this.store?.now() ?? Date.now()

  async start() {
    try {
      const account = await this.backend.auth.restore()
      if (!account) { this.set({ phase: 'signed_out', account: null }); return }
      await this.open(account)
    } catch (err) {
      this.set({ phase: this.state.account ? 'failed' : 'signed_out', error: message(err) })
    }
  }

  private async open(account: Account) {
    this.set({ account, phase: 'loading', error: null })
    const corpus = await loadCorpus(import.meta.env.BASE_URL)
    this.search = createSearch(corpus.entries.values())
    this.outbox = await Outbox.open(account.uid)
    this.store = await this.backend.openStore(account)
    this.set({ corpus, pending: await this.outbox.pending(), rejected: (await this.outbox.rejected()).length })
    try {
      if (await this.store.deletionPending()) { this.set({ phase: 'deletion_pending' }); return }
      await this.refresh()
    } catch (err) {
      const cached = await this.outbox.cached()
      if (!cached || cached.user.corpusVersion !== corpus.manifest.corpusVersion) throw err
      this.fromCache = true // offline start after an earlier successful one
      this.set({ snapshot: cached, sync: 'waiting' })
    }
    await this.restoreDraft()
    this.set({ phase: 'ready', backupAt: await this.outbox.backupAt() })
    void this.syncNow()
  }

  /** Re-reads confirmed state. Unsent answers go first, so corrections apply after them. */
  private async refresh() {
    const { corpus } = this.state
    const store = this.store!
    let snapshot = await store.load(corpus!)
    let corrected = 0
    if (snapshot.user.corpusVersion !== corpus!.manifest.corpusVersion) {
      await this.outbox!.drain(store)
      corrected = await store.migrate(corpus!)
      snapshot = await store.load(corpus!)
    }
    this.fromCache = false
    const [sessions, todayAttempts, tonight] = await Promise.all([
      store.sessions(), store.attemptsSince(this.now() - 26 * 3_600_000), store.tonight(berlinDate(this.now())),
    ])
    this.set({ snapshot, sessions, tonight, corrected: this.state.corrected + corrected, todayAttempts: this.onlyToday(todayAttempts), lastSyncAt: this.now() })
    this.cache()
  }
  private onlyToday(a: ConfirmedAttempt[]) { const d = berlinDate(this.now()); return a.filter((x) => berlinDate(x.confirmedAt) === d) }
  private cache() {
    if (this.backend.kind === 'local') return
    clearTimeout(this.cacheTimer)
    this.cacheTimer = setTimeout(() => { if (this.state.snapshot) void this.outbox?.cache(this.state.snapshot) }, 2000)
  }

  /** What the learner has answered, sent or not. For choosing questions only. */
  view(): Snapshot { return withPending(this.state.snapshot!, this.state.pending, this.now()) }

  syncNow = async () => {
    const { outbox, store } = this
    if (!outbox || !store || !this.state.snapshot || this.state.phase === 'deletion_pending') return
    this.set({ sync: 'syncing' })
    try {
      if (this.fromCache) await this.refresh()
      const r = await outbox.drain(store, ({ word, gateRevision }) => {
        const s = this.state.snapshot!
        this.set({ snapshot: { user: { ...s.user, gateRevision }, words: new Map(s.words).set(word.entryId, word) } })
      })
      if (r.sent > 0) this.cache()
      this.set({
        pending: await outbox.pending(), rejected: (await outbox.rejected()).length, sync: r.error ? 'waiting' : 'synced',
        ...(r.error ? {} : { lastSyncAt: this.now() }),
        ...(r.sent ? { todayAttempts: this.onlyToday(await store.attemptsSince(this.now() - 26 * 3_600_000)) } : {}),
      })
    } catch {
      this.set({ sync: 'waiting' })
    }
  }
  /** Another device may have moved on. */
  onVisible = async () => {
    if (this.state.phase !== 'ready') return
    await this.carryOver()
    const stale = this.backend.kind === 'firebase' && this.now() - (this.state.lastSyncAt ?? 0) > 60_000
    if (stale) await this.refresh().catch(() => this.set({ sync: 'waiting' }))
    await this.syncNow()
  }

  // ---- sittings ----
  private async restoreDraft() {
    const draft = await this.outbox!.draft<Draft>()
    this.set({ draft: draft?.corpusVersion === this.state.corpus!.manifest.corpusVersion ? draft : null })
    await this.carryOver()
  }
  /** An open round goes on the next day at the same question, as a new session, so the two-day rule still holds. */
  private async carryOver() {
    const d = this.state.draft
    if (!d || berlinDate(d.session.startedAt) === berlinDate(this.now())) return
    if (d.queue.length) await this.setDraft({ ...d, session: { id: crypto.randomUUID(), startedAt: this.now(), endedAt: null, activeMs: 0, answered: 0, correct: 0 } })
    else this.set({ draft: null })
  }
  private async setDraft(draft: Draft) {
    this.set({ draft })
    try { await this.outbox!.saveDraft(draft) } catch { this.set({ saveFailed: true }) }
  }

  /** For steps: saves first, then shows. A new card on screen is therefore always ready for a tap. */
  private async showSaved(draft: Draft) {
    await this.outbox!.saveDraft(draft)
    const live = this.state.draft?.session // study time may have been added while saving
    const activeMs = live?.id === draft.session.id ? Math.max(live.activeMs, draft.session.activeMs) : draft.session.activeMs
    this.set({ draft: { ...draft, session: { ...draft.session, activeMs } } })
  }

  /** One session per sitting and Berlin date. */
  private session(): SessionRecord {
    const s = this.state.draft?.session
    return s && s.endedAt === null && berlinDate(s.startedAt) === berlinDate(this.now()) ? s
      : { id: crypto.randomUUID(), startedAt: this.now(), endedAt: null, activeMs: 0, answered: 0, correct: 0 }
  }

  planFor(kind: RoundKind): RoundItem[] {
    const { corpus, tonight } = this.state
    const view = this.view()
    const now = this.now()
    if (kind === 'today') return planRound(view, corpus!, now)
    if (kind === 'extra') return planOptionalPractice(view, corpus!)
    if (kind === 'tough') return planTough(view, corpus!)
    return (tonight?.items ?? []).flatMap((i) => i.facetIds
      .filter((f) => displayStatus(view.words.get(i.entryId)?.facets[f], now) !== 'certified')
      .map((facetId): RoundItem => ({
        kind: 'question', entryId: i.entryId, facetId, reason: 'practice',
        templateId: nextTemplate(facetId, view.words.get(i.entryId)?.facets[facetId]),
      })))
      .sort((a, b) => (a.kind === 'question' && b.kind === 'question' ? a.facetId.localeCompare(b.facetId) : 0))
      .slice(0, POLICY.roundQuestions)
  }

  /** Drops a second click while a step is being saved, so no answer doubles and no question is skipped. */
  private async step<T>(work: () => Promise<T>): Promise<T | null> {
    if (this.stepping) return null
    this.stepping = true
    try { return await work() }
    catch (err) { console.error(err); this.set({ saveFailed: true }); return null } // for example a full disk, or storage that iOS closed in the background
    finally { this.stepping = false }
  }

  /** Returns the session ID, or null when there is nothing to ask. */
  startRound = (kind: RoundKind): Promise<string | null> => this.step(async () => {
    const queue = this.planFor(kind)
    if (queue.length === 0) return null
    const session = this.session()
    await this.showSaved(this.withNext({ session, corpusVersion: this.state.corpus!.manifest.corpusVersion, kind, queue, done: 0, active: null }))
    if (kind === 'tough') { // these go to the back, so the next round brings the others
      const now = new Set(queue.map((i) => i.entryId))
      const tough = this.state.snapshot!.user.tough ?? []
      await this.saveTough([...tough.filter((id) => !now.has(id)), ...tough.filter((id) => now.has(id))])
    }
    return session.id
  })
  /** Opens the question at the head of the queue, if it is one. */
  private withNext(d: Draft): Draft {
    const item = d.queue[0]
    const active = item?.kind === 'question'
      ? { question: buildQuestion(this.state.corpus!.entries.get(item.entryId)!, item.facetId, item.templateId, d.session.id), assistance: [], input: '', feedback: null }
      : null
    return { ...d, active }
  }
  continue = () => this.step(async () => {
    const d = this.state.draft!
    const item = d.queue[0]
    if (!item) return
    let queue = d.queue.slice(1)
    const f = d.active?.feedback
    // Anything short of a clean pass comes back once in the round, unless the tip was used.
    if (item.kind === 'question' && f && (f.outcome !== 'correct' || f.practiceOnly) && comesBack(item, d.active!.assistance)) queue = requeue(queue, item)
    await this.showSaved(this.withNext({ ...d, queue, done: d.done + (item.kind === 'question' ? 1 : 0), active: null }))
  })
  setInput(input: string) {
    const d = this.state.draft
    if (d?.active && !d.active.feedback) void this.setDraft({ ...d, active: { ...d.active, input } })
  }
  async assist(kind: Assistance) {
    const d = this.state.draft
    if (!d?.active || d.active.feedback || d.active.assistance.includes(kind)) return
    await this.setDraft({ ...d, active: { ...d.active, assistance: [...d.active.assistance, kind] } })
  }

  submit = (response: string) => this.step(async () => {
    const d = this.state.draft
    const a = d?.active
    if (!d || !a || a.feedback) return
    const { question: q, assistance } = a
    const result = evaluate(q, response)
    const entry = this.state.corpus!.entries.get(q.entryId)!
    const facetOf = () => this.view().words.get(q.entryId)?.facets[q.facetId]
    const before = displayStatus(facetOf(), this.now())
    // On disk before anything else happens.
    const answered = {
      entryId: q.entryId, batchId: entry.batchId, facetId: q.facetId, templateId: q.templateId, sessionId: d.session.id,
      outcome: result.outcome, assistance, answer: result.normalised, observedAt: this.now(),
      contentVersion: d.corpusVersion, policyVersion: POLICY.version,
    }
    // A tough word may be from a later stage. It can be practised, but it does not count yet.
    const unrecorded = !this.state.snapshot!.user.opened.includes(entry.batchId)
    if (!unrecorded) {
      const event = await this.outbox!.enqueue(answered)
      this.set({ pending: [...this.state.pending, event] })
    }
    const state = unrecorded ? reduceFacet(undefined, { ...answered, eventId: '', seq: 0, deviceId: '' }, this.now()) : facetOf()!
    const session = { ...d.session, answered: d.session.answered + 1, correct: d.session.correct + (result.outcome === 'correct' && !assistance.length ? 1 : 0) }
    await this.showSaved({
      ...d, session,
      active: { ...a, input: response, feedback: { ...result, before, after: displayStatus(state, this.now()), state, practiceOnly: assistance.length > 0 || result.outcome === 'near_miss', unrecorded } },
    })
    void this.syncNow()
    void this.saveSession()
  })

  addActive(ms: number) {
    const d = this.state.draft
    if (!d) return
    this.set({ draft: { ...d, session: { ...d.session, activeMs: d.session.activeMs + ms } } })
    this.unsavedMs += ms
    if (this.unsavedMs >= 30_000) void this.saveSession()
  }
  saveSession = async () => {
    const d = this.state.draft
    if (!d || !this.store) return
    this.unsavedMs = 0
    this.set({ sessions: [...this.state.sessions.filter((s) => s.id !== d.session.id), d.session] })
    try { await this.outbox!.saveDraft(d) } catch { this.set({ saveFailed: true }); return }
    void this.store.saveSession(d.session).catch(() => { /* effort time only; never hold up the learner for it */ })
  }
  async endSession() {
    const d = this.state.draft
    if (!d) return
    this.set({ draft: { ...d, session: { ...d.session, endedAt: this.now() } } })
    await this.saveSession()
    this.set({ draft: null })
    await this.outbox!.clearDraft()
  }
  todayActiveMs(): number {
    const today = berlinDate(this.now())
    const d = this.state.draft?.session
    return this.state.sessions.filter((s) => s.id !== d?.id && berlinDate(s.startedAt) === today).reduce((n, s) => n + s.activeMs, 0) + (d?.activeMs ?? 0)
  }

  // ---- gate, tonight, reports, settings ----
  async unlock(): Promise<GateResult> {
    await this.syncNow()
    const r = await this.store!.confirmGate(this.state.corpus!, (await this.outbox!.pending()).length)
    await this.refresh()
    return r
  }
  /** Changing level drops the open round but no results. */
  async setLevel(level: Level) {
    await this.syncNow()
    const user = await this.store!.setLevel(level, this.state.corpus!)
    if (this.state.draft) await this.endSession()
    this.set({ snapshot: { ...this.state.snapshot!, user } })
    this.cache()
  }
  async makeTonight() {
    const set = planTonight(this.view(), this.state.corpus!, this.state.todayAttempts, this.now(), (this.state.tonight?.version ?? 0) + 1)
    this.set({ tonight: set })
    await this.store!.saveTonight(set).catch(() => { /* can be rebuilt */ })
  }
  async report(entryId: string, facetId: FacetId | null, templateId: string | null, reason: string) {
    await this.store!.report({ id: crypto.randomUUID(), entryId, facetId, templateId, reason: reason.slice(0, 500), contentVersion: this.state.corpus!.manifest.corpusVersion, createdAt: this.now() })
  }
  reports = async (): Promise<ContentReport[]> => (await this.store!.reports()).sort((a, b) => b.createdAt - a.createdAt)
  async deleteReport(id: string) { await this.store!.deleteReport!(id) }
  /** Remembers when the last backup was made, for the reminder. */
  async backupSaved() { const at = this.now(); this.set({ backupAt: at }); await this.outbox?.setBackupAt(at).catch(() => { /* only the reminder depends on it */ }) }
  /** iOS can close our storage while the app sleeps. Then a fresh start is the cure, before the next answer is lost. */
  storageWorks = async (): Promise<boolean> => { try { await this.outbox?.draft(); await this.store?.tonight('check'); return true } catch { return false } }
  async saveSettings(settings: Settings) {
    const s = this.state.snapshot!
    this.set({ snapshot: { ...s, user: { ...s.user, settings } } })
    await this.store!.saveSettings(settings)
  }

  /** Puts a word on the learner's own list, or takes it off. */
  toggleTough = (id: string) => this.step(() => {
    const tough = this.state.snapshot!.user.tough ?? []
    return this.saveTough(tough.includes(id) ? tough.filter((x) => x !== id) : [id, ...tough])
  })
  /** Saves first, then shows, so a blue star is always a saved star. */
  private async saveTough(tough: string[]) {
    await this.store!.saveTough(tough)
    const s = this.state.snapshot!
    this.set({ snapshot: { ...s, user: { ...s.user, tough } } })
    this.cache()
  }

  // ---- own data ----
  async exportData() {
    return { ...await this.store!.exportAll(), pendingNotConfirmed: await this.outbox!.pending(), rejected: await this.outbox!.rejected() }
  }
  /** Replaces the results on this device with a backup. Returns how many words it holds. */
  async restoreBackup(text: string): Promise<number> {
    const data = parseBackup(text, this.state.corpus!)
    if (!this.store?.restore) throw new Error('With an account, your progress syncs by itself.')
    await this.syncNow() // nothing old may be sent into the restored results
    if ((await this.outbox!.pending()).length > 0) throw new Error('Some answers are still being saved. Try again in a moment.')
    await this.store.restore(data)
    await this.outbox!.clearDraft()
    this.set({ draft: null })
    await this.refresh()
    return data.words.filter((w) => !w.entryId.startsWith('grammar-')).length
  }
  async signOut() {
    clearTimeout(this.cacheTimer)
    await this.outbox?.purge()
    this.outbox?.close()
    await this.backend.auth.signOut()
    this.store = null
    this.outbox = null
    this.state = initial
    this.set({ phase: 'signed_out' })
  }
  async deleteEverything(onStage: (s: DeleteStage | 'device' | 'account') => void) {
    await this.store!.deleteAll(onStage)
    onStage('device')
    clearTimeout(this.cacheTimer)
    await this.outbox!.purge()
    onStage('account')
    await this.backend.auth.deleteAccount()
    this.state = initial
    this.set({})
    await this.start()
  }
}

export const message = (err: unknown): string => (err instanceof Error ? err.message : String(err))
