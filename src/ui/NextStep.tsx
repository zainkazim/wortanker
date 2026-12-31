import { Link, useNavigate } from 'react-router'
import { useApp, useNow } from '../app/context.tsx'
import type { RoundKind } from '../app/controller.ts'
import { getGateState } from '../engine/gate.ts'
import { activeBatch, isLesson, stageNo, wordIds } from '../engine/levels.ts'
import { nextCheckpoint, planOptionalPractice, planRound } from '../engine/planner.ts'
import { POLICY } from '../engine/policy.ts'
import { isFinished, wordStatus } from '../engine/progress.ts'
import { berlinDate } from '../engine/time.ts'
import type { Corpus, Snapshot } from '../engine/types.ts'
import { Meter } from './components.tsx'
import { formatDateTime, plural } from './labels.ts'

export const newWordsToday = (view: Snapshot, corpus: Corpus, now: number): number =>
  [...view.words.values()].filter((w) => berlinDate(w.introducedAt) === berlinDate(now) && !isLesson(corpus.entries.get(w.entryId)!)).length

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
  const finished = ids.filter((id) => isFinished(wordStatus(corpus!.entries.get(id)!, view.words.get(id), now))).length
  const plan = planRound(view, corpus!, now)
  const fresh = plan.filter((i) => i.kind === 'introduce').map((i) => corpus!.entries.get(i.entryId)!)
  const known = plan.filter((i) => i.kind === 'question' && i.reason !== 'new').length
  const lessons = fresh.filter(isLesson).length
  const next = nextCheckpoint(view, corpus!, now)
  const gate = getGateState(snapshot!, corpus!, pending.length)
  const start = async (kind: RoundKind) => { const id = await app.startRound(kind); if (id) navigate(`/practice/${id}`) }
  const learn = [fresh.length - lessons > 0 && plural(fresh.length - lessons, 'new word'), lessons > 0 && plural(lessons, 'grammar lesson')].filter(Boolean).join(' and ')
  const today = newWordsToday(view, corpus!, now)
  const goal = today >= POLICY.newPerDay && known === 0

  return (
    <section className="hero">
      <p className="eyebrow">{snapshot!.user.level} · Stage {stageNo(m, batch.id)}</p>
      <h2>{batch.title}</h2>
      <Meter value={finished} max={ids.length} label={`${finished} of ${ids.length} words finished`} />
      {started > finished && <p className="small">You have started {plural(started, 'word')}. {today > 0 && `${plural(today, 'new word')} today.`}</p>}
      {draft && draft.queue.length > 0 ? (
        <button className="primary big" onClick={() => navigate(`/practice/${draft.session.id}`)}>Resume round ({draft.queue.filter((i) => i.kind === 'question').length} left)</button>
      ) : plan.length > 0 ? (
        <>
          {goal && <p><strong>Goal reached: {today} new words today.</strong> Stop here, or go on if you like.</p>}
          <button className="primary big" onClick={() => void start('today')}>{learn ? `Learn ${learn}` : `Practise ${plural(known, 'word')}`}</button>
          {learn && known > 0 && <p className="small">Starts with {plural(known, 'word')} you know.</p>}
          {!learn && known > 0 && ids.some((id) => !view.words.has(id)) && <p className="small">A short catch-up first. Then new words come again.</p>}
        </>
      ) : gate.kind === 'unlockable' ? null : (
        <>
          <p><strong>You are done for now.</strong> {next ? `Your next words open ${formatDateTime(next)}.` : 'Everything here is up to date.'}</p>
          {planOptionalPractice(view, corpus!).length > 0 && (
            <><button onClick={() => void start('extra')}>Extra practice</button>
              <p className="small">Optional. It does not finish a word sooner.</p></>
          )}
        </>
      )}
      {gate.kind === 'unlockable' && <p className="notice good">The next stage is ready. <Link to="/journey#next-stage">Open the next stage</Link></p>}
    </section>
  )
}
