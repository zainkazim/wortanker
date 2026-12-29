import { Link, useNavigate } from 'react-router'
import { useApp, useNow } from '../app/context.tsx'
import type { RoundKind } from '../app/controller.ts'
import { getGateState, introductionsPaused } from '../engine/gate.ts'
import { activeBatch, isLesson, stageNo, wordIds } from '../engine/levels.ts'
import { nextCheckpoint, planOptionalPractice, planRound } from '../engine/planner.ts'
import { wordStatus } from '../engine/progress.ts'
import { Meter } from './components.tsx'
import { formatDateTime, plural } from './labels.ts'

/** Where you are and the one thing to do now. */
export function NextStep() {
  const { app, corpus, snapshot, draft, pending } = useApp()
  const navigate = useNavigate()
  const now = useNow()
  const view = app.view()
  const m = corpus!.manifest
  const batch = activeBatch(snapshot!.user, m)!
  const ids = wordIds(corpus!, batch)
  const started = ids.filter((id) => view.words.has(id)).length
  const finished = ids.filter((id) => wordStatus(corpus!.entries.get(id)!, snapshot!.words.get(id), now) === 'certified').length
  const plan = planRound(view, corpus!, now)
  const fresh = plan.filter((i) => i.kind === 'introduce').map((i) => corpus!.entries.get(i.entryId)!)
  const lessons = fresh.filter(isLesson).length
  const next = nextCheckpoint(view, corpus!, now)
  const gate = getGateState(snapshot!, corpus!, now, pending.length)
  const start = async (kind: RoundKind) => { const id = await app.startRound(kind); if (id) navigate(`/practice/${id}`) }
  const learn = [fresh.length - lessons > 0 && plural(fresh.length - lessons, 'new word'), lessons > 0 && plural(lessons, 'grammar lesson')].filter(Boolean).join(' and ')

  return (
    <section className="card">
      <p className="eyebrow">{snapshot!.user.level} · Stage {stageNo(m, batch.id)}</p>
      <h2>{batch.title}</h2>
      <Meter value={finished} max={ids.length} label={`${finished} of ${ids.length} words finished`} />
      <p className="muted small">{started === 0 ? 'You have not started this stage yet.' : `You have started ${plural(started, 'word')}. A word is finished when you get it right on two different days.`}</p>
      {draft && draft.queue.length > 0 ? (
        <button className="primary big" onClick={() => navigate(`/practice/${draft.session.id}`)}>Resume round ({draft.queue.length} left)</button>
      ) : plan.length > 0 ? (
        <button className="primary big" onClick={() => void start('today')}>{learn ? `Learn ${learn}` : `Practise ${plural(plan.length, 'question')}`}</button>
      ) : gate.kind === 'unlockable' ? null : (
        <>
          <p><strong>You are done for now.</strong> {next ? `Your next questions open ${formatDateTime(next)}.` : 'Everything here is up to date.'}</p>
          {planOptionalPractice(view, corpus!, now).length > 0 && (
            <><button onClick={() => void start('extra')}>Extra practice</button>
              <p className="muted small">Optional. It does not finish a word sooner, and a wrong answer sends that question back to practice.</p></>
          )}
        </>
      )}
      {introductionsPaused(view, corpus!, now) && <p className="notice">New words wait until you have reviewed the older ones.</p>}
      {gate.kind === 'unlockable' && <p className="notice good">You finished this stage. <Link to="/journey#next-stage">Open the next stage</Link></p>}
    </section>
  )
}
