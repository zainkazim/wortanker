import { useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { useApp, useNow } from '../app/context.tsx'
import { message } from '../app/controller.ts'
import { getGateState, type Blocker } from '../engine/gate.ts'
import { activeBatchId, isLesson, stageNo, wordIds } from '../engine/levels.ts'
import { wordStatus } from '../engine/progress.ts'
import type { BatchInfo, Level } from '../engine/types.ts'
import { Dialog, German, Page, Status } from '../ui/components.tsx'
import { FACET_LABEL, formatDateTime, plural, STATUS } from '../ui/labels.ts'
import { NextStep } from '../ui/NextStep.tsx'
import { Difficulty, LEVEL_TEXT } from '../ui/plan.tsx'

type FacetBlocker = Extract<Blocker, { type: 'facet' }>
interface Stop { title: string; lesson: boolean; ids: string[] }

/** Ten words per stop, with each grammar lesson as a stop of its own. */
function stopsOf(batch: BatchInfo): Stop[] {
  const out: Stop[] = []
  let ids: string[] = []
  let from = 1
  const close = () => { if (ids.length) { out.push({ title: `Words ${from}–${from + ids.length - 1}`, lesson: false, ids }); from += ids.length; ids = [] } }
  for (const id of batch.entryIds) {
    if (id.startsWith('grammar-')) { close(); out.push({ title: 'Grammar', lesson: true, ids: [id] }) }
    else { ids.push(id); if (ids.length === 10) close() }
  }
  close()
  return out
}

const STOP = { done: { icon: '✓', text: 'finished' }, active: { icon: '●', text: 'in progress' }, next: { icon: '★', text: 'next' }, later: { icon: '', text: 'later' } } as const

export function Journey() {
  const { app, corpus, snapshot, pending } = useApp()
  const navigate = useNavigate()
  const now = useNow()
  const [note, setNote] = useState('')
  const [busy, setBusy] = useState(false)
  const [open, setOpen] = useState<Stop | null>(null)
  const [moveTo, setMoveTo] = useState<Level | null>(null)
  const m = corpus!.manifest
  const user = snapshot!.user
  const activeId = activeBatchId(user, m)!
  const gate = getGateState(snapshot!, corpus!, now, pending.length)
  const blockers = gate.kind === 'locked' ? gate.blockers : []
  const facets = blockers.filter((b): b is FacetBlocker => b.type === 'facet')
  const byWord = Map.groupBy(facets, (b) => b.entryId)
  const earlier = [...byWord].filter(([, bs]) => bs[0]!.batchId !== activeId)
  const entry = (id: string) => corpus!.entries.get(id)!
  const statusOf = (id: string) => wordStatus(entry(id), snapshot!.words.get(id), now)
  const reason = (b: FacetBlocker) => `${FACET_LABEL[b.facetId]}: ${STATUS[b.status].label.toLowerCase()}${b.availableAt ? ` (${b.availableAt > now ? `opens ${formatDateTime(b.availableAt)}` : 'open now'})` : ''}`

  const unlock = async () => {
    setBusy(true)
    try { const r = await app.unlock(); setNote(r.ok ? `Stage ${stageNo(m, r.receipt.nextBatch)} is open.` : 'This stage is not finished yet.') }
    catch (e) { setNote(`Could not check: ${message(e)}. Nothing was changed.`) }
    setBusy(false)
  }
  const move = async () => {
    setBusy(true)
    try { await app.setLevel(moveTo!); setNote(`You are now on ${moveTo}.`); setMoveTo(null); window.scrollTo(0, 0) } catch (e) { setNote(`Could not change level: ${message(e)}`) }
    setBusy(false)
  }

  const trail = (batch: BatchInfo) => {
    let nextSeen = false
    return (
      <ol className="trail">
        {stopsOf(batch).map((s, i) => {
          const st = s.ids.map(statusOf)
          let state: keyof typeof STOP = st.every((x) => x === 'certified') ? 'done' : st.some((x) => x !== 'not_introduced') ? 'active' : 'later'
          if (state === 'later' && !nextSeen) { state = 'next'; nextSeen = true }
          const label = s.lesson ? entry(s.ids[0]!).headword : s.title
          return (
            <li key={s.ids[0]} style={{ '--x': Math.round(Math.sin(i * 0.9) * 100) / 100 } as React.CSSProperties}>
              <button className={`stop ${state}${s.lesson ? ' lesson' : ''}`} onClick={() => setOpen(s)}>
                <span className="dot" aria-hidden="true">{STOP[state].icon || (s.lesson ? 'G' : Math.ceil((i + 1) / 1.5))}</span>
                <span className="stoplabel"><strong>{label}</strong><br />{s.lesson ? `Grammar lesson, ${STOP[state].text}` : state === 'later' || state === 'next' ? STOP[state].text : `${st.filter((x) => x === 'certified').length} of ${s.ids.length} finished`}</span>
              </button>
            </li>
          )
        })}
      </ol>
    )
  }

  return (
    <Page title="Your roadmap">
      <NextStep />
      <p role="status">{note}</p>
      {m.levels.map((l) => {
        const current = l.level === user.level
        const ready = m.batches.filter((b) => b.id >= l.first && b.id <= l.last)
        if (ready.length === 0) return null
        const planned = l.last - l.first + 1
        return (
          <section key={l.level} className={`level ${l.level}`} aria-label={`Level ${l.level}`}>
            <div className="levelhead">
              <h2>{l.level} · {l.name}</h2>
              <p>{LEVEL_TEXT[l.level].can}</p>
              <p className="small">{planned} stages, words {((l.first - 1) * 100 + 1).toLocaleString('en-GB')} to {(l.last * 100).toLocaleString('en-GB')}{l.level === 'B1' ? '. The 2,500-word mark is at the end of this level' : ''}.</p>
              {!current && <button disabled={busy} onClick={() => setMoveTo(l.level)}>{user.opened.some((id) => id >= l.first && id <= l.last) ? `Go back to ${l.level}` : `Start at ${l.level}`}</button>}
            </div>
            {current && ready.filter((b) => user.opened.includes(b.id)).map((b) => {
              const ids = wordIds(corpus!, b)
              return b.id !== activeId ? (
                <details key={b.id}><summary>Stage {stageNo(m, b.id)}: {b.title} <span className="stamp">⚓ finished</span></summary>{trail(b)}</details>
              ) : (
                <div key={b.id}>
                  <h3>Stage {stageNo(m, b.id)}: {b.title}</h3>
                  {trail(b)}
                  <div className="card" id="next-stage">
                    {gate.kind === 'all_passed' ? <><h3>You finished every stage</h3><p>Reviews continue, because words fade without them. This is not an exam result.</p></>
                      : gate.kind === 'waiting_for_content' ? <><h3>You finished everything that is ready here</h3><p>The next stage is not written yet. Keep up your reviews, or start another level below.</p></>
                        : <>
                          <h3>🏁 End of stage {stageNo(m, b.id)}</h3>
                          <p>{gate.kind === 'unlockable' ? 'Everything here is finished. The next stage is ready for you.'
                            : `The next stage opens when all ${ids.length} words${b.entryIds.length > ids.length ? ` and ${b.entryIds.length - ids.length} grammar lessons` : ''} here are finished. ${plural(b.entryIds.filter((id) => byWord.has(id)).length, 'word or lesson', 'words and lessons')} to go.`}</p>
                          <button className="primary" disabled={gate.kind !== 'unlockable' || busy} onClick={() => void unlock()}>Open the next stage</button>
                        </>}
                    {(earlier.length > 0 || blockers.length > facets.length) && (
                      <><p><strong>Also needed first:</strong></p>
                        <ul>
                          {blockers.map((x) => x.type === 'pending_sync' ? <li key="s">{plural(x.count, 'answer')} waiting to be saved.</li>
                            : x.type === 'version_mismatch' ? <li key="v">The word list is being updated. Reload the app.</li>
                              : x.type === 'content_repair' ? <li key={x.entryId}><German>{corpus!.entries.get(x.entryId)?.headword ?? x.entryId}</German>: we are correcting this word. This is not your mistake.</li> : null)}
                          {earlier.map(([id, bs]) => <li key={id}>Earlier word <Link to={`/word/${id}`} lang="de">{entry(id).headword}</Link>: {bs.map(reason).join('; ')}</li>)}
                        </ul></>
                    )}
                  </div>
                </div>
              )
            })}
            {ready.length < planned && <p className="muted small">{plural(planned - ready.length, 'more stage')} planned for {l.level}, not written yet.</p>}
          </section>
        )
      })}
      <Dialog title={open ? (open.lesson ? entry(open.ids[0]!).headword : open.title) : ''} open={!!open} onClose={() => setOpen(null)}>
        {open?.lesson && <p>{entry(open.ids[0]!).explanation.summaryEn}</p>}
        <ul className="plain checks">
          {open?.ids.map((id) => (
            <li key={id}><Link to={`/word/${id}`} lang={isLesson(entry(id)) ? 'en' : 'de'}>{isLesson(entry(id)) ? 'Read the lesson' : entry(id).headword}</Link> <Status value={statusOf(id)} /> {!open.lesson && <Difficulty entry={entry(id)} />}
              {byWord.has(id) && snapshot!.words.has(id) && <div className="muted small">{byWord.get(id)!.map(reason).join('; ')}</div>}</li>
          ))}
        </ul>
        <div className="row"><button onClick={() => setOpen(null)}>Close</button></div>
      </Dialog>
      <Dialog title={`Move to ${moveTo}?`} open={!!moveTo} onClose={() => setMoveTo(null)}>
        <p>Your results stay. Words you have already started will still come back for review. You can return at any time.</p>
        <div className="row"><button className="primary" disabled={busy} onClick={() => void move()}>Move to {moveTo}</button><button onClick={() => setMoveTo(null)}>Cancel</button></div>
      </Dialog>
      <p><button className="quiet" onClick={() => navigate('/guide')}>How does this work?</button></p>
    </Page>
  )
}
