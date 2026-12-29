import { Link, useNavigate } from 'react-router'
import { useApp, useNow } from '../app/context.tsx'
import type { RoundKind } from '../app/controller.ts'
import { getGateState, introductionsPaused } from '../engine/gate.ts'
import { countOutstanding, nextCheckpoint, planOptionalPractice, planRound } from '../engine/planner.ts'
import { Meter, Page } from '../ui/components.tsx'
import { formatDateTime, minutes, plural } from '../ui/labels.ts'

export function Today() {
  const { app, corpus, snapshot, draft, pending, todayAttempts, corrected } = useApp()
  const navigate = useNavigate()
  const now = useNow()
  const view = app.view()
  const batch = corpus!.manifest.batches.find((b) => b.id === snapshot!.user.introducedThrough)!
  const introduced = batch.entryIds.filter((id) => snapshot!.words.has(id)).length
  const due = countOutstanding(view, corpus!, now)
  const plan = planRound(view, corpus!, now)
  const fresh = plan.filter((i) => i.kind === 'introduce').length
  const paused = introductionsPaused(view, corpus!, now)
  const next = nextCheckpoint(view, corpus!, now)
  const gate = getGateState(snapshot!, corpus!, now, pending.length)
  const openChecks = gate.kind === 'locked' ? gate.blockers.filter((b) => b.type === 'facet' && b.batchId === batch.id).length : 0
  const target = snapshot!.user.settings.sessionMinutes
  const spent = minutes(app.todayActiveMs())
  const inRound = !!draft && draft.queue.length > 0

  const start = async (kind: RoundKind) => { const id = await app.startRound(kind); if (id) navigate(`/practice/${id}`) }

  return (
    <Page title="Today">
      {corrected > 0 && <p className="notice">A word was corrected, so {plural(corrected, 'word')} went back to practice. Your other results are unchanged.</p>}
      <section className="card">
        <h2>Batch {batch.id}: {batch.title}</h2>
        <p>{batch.entryIds.length} entries in this batch. {introduced} started, {plural(openChecks, 'check')} still open.</p>
        {inRound ? (
          <button className="primary big" onClick={() => navigate(`/practice/${draft.session.id}`)}>Resume round ({draft.queue.length} left)</button>
        ) : plan.length > 0 ? (
          <button className="primary big" onClick={() => void start('today')}>
            {fresh ? `Learn ${plural(fresh, 'new word')}` : `Practise ${plural(plan.length, 'check')}`}
          </button>
        ) : (
          <>
            <p><strong>Nothing to do right now.</strong> {next ? `Your next check opens ${formatDateTime(next)}.` : 'Every check in this batch is up to date.'}</p>
            {planOptionalPractice(view, corpus!, now).length > 0 && (
              <><button onClick={() => void start('extra')}>Extra practice</button>
                <p className="muted small">Optional. It cannot open a check early, and a wrong answer sends that check back to practice.</p></>
            )}
          </>
        )}
        {paused && <p className="notice">New words are paused until older reviews are done.</p>}
        {gate.kind === 'unlockable' && <p className="notice good">This batch has passed. <Link to="/journey">Unlock the next batch</Link></p>}
      </section>
      <section className="grid">
        <div className="card stat"><strong>{due}</strong><span>checks due now</span></div>
        <div className="card stat"><strong>{todayAttempts.length}</strong><span>answers saved today</span></div>
        <div className="card stat"><strong>{next ? formatDateTime(next) : '—'}</strong><span>next delayed check</span></div>
      </section>
      <section className="card">
        <Meter value={spent} max={target} label={`${spent} of ${target} minutes today`} />
        <p className="muted small">Time shows effort only. It never unlocks a batch.</p>
      </section>
      <Link to="/tonight" className="card linkcard"><strong>Tonight</strong><span>A 5–10 minute review before sleep</span></Link>
    </Page>
  )
}
