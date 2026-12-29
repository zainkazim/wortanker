import { useState } from 'react'
import { Link } from 'react-router'
import { useApp, useNow } from '../app/context.tsx'
import { message } from '../app/controller.ts'
import { getGateState, type Blocker } from '../engine/gate.ts'
import { POLICY } from '../engine/policy.ts'
import { wordStatus } from '../engine/progress.ts'
import { German, Meter, Page, Status } from '../ui/components.tsx'
import { FACET_LABEL, formatDate, formatDateTime, plural, STATUS } from '../ui/labels.ts'

type FacetBlocker = Extract<Blocker, { type: 'facet' }>

export function Journey() {
  const { app, corpus, snapshot, pending, backend } = { ...useApp(), backend: useApp().app.backend.kind }
  const now = useNow()
  const [note, setNote] = useState('')
  const [busy, setBusy] = useState(false)
  const gate = getGateState(snapshot!, corpus!, now, pending.length)
  const blockers = gate.kind === 'locked' ? gate.blockers : []
  const facets = blockers.filter((b): b is FacetBlocker => b.type === 'facet')
  const activeId = snapshot!.user.introducedThrough
  const older = facets.filter((b) => b.batchId < activeId)
  const byWord = Map.groupBy(facets, (b) => b.entryId)
  const word = (id: string) => corpus!.entries.get(id)!
  const unlock = async () => {
    setBusy(true)
    try {
      const r = await app.unlock()
      setNote(r.ok ? `Batch ${r.receipt.nextBatch} is open.` : 'The batch is still locked. The list below shows why.')
    } catch (e) { setNote(`Could not check with the server: ${message(e)}. Nothing was unlocked.`) }
    setBusy(false)
  }
  const reason = (b: FacetBlocker) => `${FACET_LABEL[b.facetId]}: ${STATUS[b.status].label.toLowerCase()}${b.availableAt ? ` (${b.availableAt > now ? `opens ${formatDateTime(b.availableAt)}` : 'open now'})` : ''}`

  return (
    <Page title="Journey">
      <section className="card">
        {gate.kind === 'all_passed' ? (
          <><h2>All batches passed</h2><p>You passed every checkpoint. Reviews continue: words fade without them, and this is not an exam result.</p></>
        ) : gate.kind === 'waiting_for_content' ? (
          <><h2>Every published batch has passed</h2><p>Batch {activeId + 1} is not published yet. Keep up with your reviews until it is.</p></>
        ) : (
          <>
            <h2>Next batch</h2>
            {gate.kind === 'locked'
              ? <p>Locked. {plural(facets.length, 'check')} in {plural(byWord.size, 'word')} still open.</p>
              : <p>Every check has passed. You can open batch {gate.nextBatch}.</p>}
            <button className="primary" disabled={gate.kind !== 'unlockable' || busy} onClick={() => void unlock()}>Unlock next batch</button>
          </>
        )}
        <p role="status">{note}</p>
        <ul>
          {blockers.map((b) => b.type === 'pending_sync' ? <li key="s">{plural(b.count, 'answer')} waiting for sync{backend === 'local' ? '' : ', so the gate cannot be checked yet'}.</li>
            : b.type === 'version_mismatch' ? <li key="v">The word list is being updated. Reload the app.</li>
              : b.type === 'content_repair' ? <li key={b.entryId}><German>{corpus!.entries.get(b.entryId)?.headword ?? b.entryId}</German>: content repair pending. This is not your mistake.</li> : null)}
          {[...Map.groupBy(older, (b) => b.entryId)].map(([id, bs]) => <li key={id}>Older word <Link to={`/word/${id}`} lang="de">{word(id).headword}</Link>: {bs.map(reason).join('; ')}</li>)}
        </ul>
      </section>
      <ol className="plain">
        {Array.from({ length: corpus!.manifest.plannedBatches }, (_, i) => i + 1).map((id) => {
          const batch = corpus!.manifest.batches.find((b) => b.id === id)
          if (!batch) return null
          if (id > activeId) return <li key={id} className="card"><h2>Batch {id}: {batch.title}</h2><p>Locked until batch {id - 1} passes and older reviews are done.</p></li>
          const passed = batch.entryIds.filter((e) => wordStatus(word(e), snapshot!.words.get(e), now) === 'certified').length
          const groups = Array.from({ length: Math.ceil(batch.entryIds.length / POLICY.groupSize) }, (_, g) => batch.entryIds.slice(g * POLICY.groupSize, (g + 1) * POLICY.groupSize))
          return (
            <li key={id} className="card">
              <h2>Batch {id}: {batch.title}{id < activeId && <span className="stamp"> ⚓ checkpoint reached</span>}</h2>
              <Meter value={passed} max={batch.entryIds.length} label={`${passed} passed · ${batch.entryIds.length - passed} pending`} />
              {id === activeId && groups.map((g, n) => {
                const ok = g.filter((e) => !byWord.has(e)).length
                return (
                  <details key={n}>
                    <summary>Words {n * POLICY.groupSize + 1}–{n * POLICY.groupSize + g.length}: {ok} of {g.length} passed</summary>
                    <ul className="plain checks">
                      {g.map((e) => (
                        <li key={e}><Link to={`/word/${e}`} lang="de">{word(e).headword}</Link> <Status value={wordStatus(word(e), snapshot!.words.get(e), now)} />
                          {byWord.has(e) && <div className="muted small">{byWord.get(e)!.map(reason).join('; ')}</div>}</li>
                      ))}
                    </ul>
                  </details>
                )
              })}
            </li>
          )
        })}
      </ol>
      {corpus!.manifest.batches.length < corpus!.manifest.plannedBatches && (
        <p className="muted">{corpus!.manifest.batches.length} of {corpus!.manifest.plannedBatches} planned batches published. List version {corpus!.manifest.corpusVersion}, checked {formatDate(now)}.</p>
      )}
    </Page>
  )
}
