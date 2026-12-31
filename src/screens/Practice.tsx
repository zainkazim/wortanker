import { useEffect, useRef, useState } from 'react'
import { Link, Navigate, useNavigate, useParams } from 'react-router'
import { useApp } from '../app/context.tsx'
import type { ActiveQuestion } from '../app/controller.ts'
import { comesBack } from '../engine/planner.ts'
import { activeBatch, wordIds } from '../engine/levels.ts'
import { dayStreak, sittingResult, wordStatus } from '../engine/progress.ts'
import { tipFor } from '../engine/evaluate.ts'
import { eligibleAt } from '../engine/time.ts'
import type { Entry } from '../engine/types.ts'
import { Dialog, Explanation, German, Meter, Page, ReportProblem, Sources, Speak } from '../ui/components.tsx'
import { Difficulty } from '../ui/plan.tsx'
import { formatDate, formatDateTime, plural } from '../ui/labels.ts'
import { FormTable, LessonText } from './Word.tsx'

export function Practice() {
  const { app, corpus, draft } = useApp()
  const { sessionId } = useParams()
  const navigate = useNavigate()
  if (!draft || draft.session.id !== sessionId) return <Navigate to={draft?.queue.length ? `/practice/${draft.session.id}` : '/today'} replace />

  const item = draft.queue[0]
  const left = draft.queue.filter((i) => i.kind === 'question').length
  const leave = () => { void app.saveSession(); navigate('/today') }

  if (!item) {
    const more = app.planFor('today').length > 0
    return (
      <Page title="Round finished">
        <section className="card">
          <p className="word">{draft.session.correct} of {draft.session.answered}</p>
          <p>correct without help.</p>
          <Achieved />
          <div className="row">
            {more && <button className="primary" onClick={() => void app.startRound('today')}>Next round</button>}
            <button onClick={() => { void app.endSession(); navigate('/today') }}>End session</button>
          </div>
        </section>
      </Page>
    )
  }
  const entry = corpus!.entries.get(item.entryId)!
  return (
    <Page title="Practice" quiet>
      <div className="roundbar">
        <button className="quiet" onClick={leave}>Pause</button>
        <div className="meter-track" aria-hidden="true"><div style={{ width: `${(draft.done / Math.max(1, draft.done + left)) * 100}%` }} /></div>
        <span aria-label={`${left} left in this round`}>{left}</span>
      </div>
      {item.kind === 'introduce' ? (item.forms ? <FormCard key={`${entry.id}-forms`} entry={entry} /> : <StudyCard key={entry.id} entry={entry} />)
        : draft.active && <QuestionCard again={comesBack(item, draft.active.assistance)} key={`${draft.done}-${draft.active.question.templateId}-${entry.id}`} active={draft.active} entry={entry} />}
    </Page>
  )
}

/** Shows what the sitting brought, with the words themselves. */
function Achieved() {
  const { app, corpus, snapshot, sessions, draft } = useApp()
  const now = app.now()
  const view = app.view()
  const { met, finished } = sittingResult(view, corpus!, draft!.session.startedAt, now)
  const days = dayStreak([...sessions, draft!.session], now)
  const ids = wordIds(corpus!, activeBatch(snapshot!.user, corpus!.manifest)!)
  const done = ids.filter((id) => wordStatus(corpus!.entries.get(id)!, view.words.get(id), now) === 'certified').length
  const list = (title: string, words: Entry[]) => words.length > 0 && <><h2>{title}</h2><p><German>{words.map((e) => e.headword).join(' · ')}</German></p></>
  return (
    <>
      {list('✓ Finished', finished)}
      {list('New for you', met)}
      <Meter value={done} max={ids.length} label={`${done} of ${ids.length} words finished in this stage`} />
      <p><strong>{plural(days, 'day')} in a row.</strong> Come back tomorrow: that is when words get finished.</p>
    </>
  )
}

/** The forms of a word that is already known, shown just before they are asked. */
function FormCard({ entry }: { entry: Entry }) {
  useEffect(() => { window.scrollTo(0, 0) }, [])
  const sense = entry.senses[0]!
  return (
    <section className="stage" aria-label="Forms of a word you know">
      <p className="eyebrow">You know this word. Now its forms</p>
      <p className="word"><German>{entry.forms.article ? `${entry.forms.article} ` : ''}{entry.headword}</German></p>
      <p className="meaning">{sense.meaningEn}</p>
      <FormTable entry={entry} />
      <p>{entry.explanation.summaryEn}</p>
      <div className="thumb"><NextButton big /></div>
    </section>
  )
}

/** Takes the focus for keyboard users without moving the page. */
function NextButton({ big = false }: { big?: boolean }) {
  const { app } = useApp()
  const ref = useRef<HTMLButtonElement>(null)
  useEffect(() => { ref.current?.focus({ preventScroll: true }) }, [])
  return <button ref={ref} className={big ? 'primary big' : 'primary'} onClick={() => void app.continue()}>Continue</button>
}

function StudyCard({ entry }: { entry: Entry }) {
  useEffect(() => { window.scrollTo(0, 0) }, []) // each card starts at its top
  const sense = entry.senses[0]!
  if (entry.lesson) return (
    <section className="stage" aria-label="Grammar lesson">
      <p className="eyebrow">Grammar lesson</p>
      <p className="word lessontitle">{entry.headword}</p>
      <LessonText entry={entry} />
      <p className="muted small">Exception: {entry.explanation.exceptions}</p>
      <div className="thumb"><NextButton big /></div>
    </section>
  )
  return (
    <section className="stage" aria-label="New word">
      <p className="eyebrow">New word</p>
      <p className="word"><German>{entry.forms.article ? `${entry.forms.article} ` : ''}{entry.headword}</German></p>
      <p className="meaning">{sense.meaningEn}</p>
      <Speak text={`${entry.forms.article ?? ''} ${entry.headword}`} label="Listen" />
      <p className="example"><German>{sense.exampleDe}</German><br /><span className="muted">{sense.exampleEn}</span></p>
      <details><summary>Forms and more</summary><FormTable entry={entry} /><p>{entry.explanation.summaryEn}</p><p><Difficulty entry={entry} why /></p></details>
      <div className="thumb"><NextButton big /></div>
    </section>
  )
}

function QuestionCard({ active, entry, again }: { active: ActiveQuestion; entry: Entry; again: boolean }) {
  const { app } = useApp()
  const { question: q, feedback, assistance } = active
  const input = useRef<HTMLInputElement>(null)
  useEffect(() => { window.scrollTo(0, 0) }, [])
  const [hint, setHint] = useState(assistance.includes('hint'))
  const [tip, setTip] = useState(false)
  const answer = tipFor(q)
  const answerLang = q.choiceLang === 'en' || q.match === 'english' ? 'en' : 'de'
  useEffect(() => { if (!feedback) input.current?.focus() }, [feedback])

  const insert = (c: string) => {
    const el = input.current!
    const [a, b] = [el.selectionStart ?? el.value.length, el.selectionEnd ?? el.value.length]
    app.setInput(el.value.slice(0, a) + c + el.value.slice(b))
    requestAnimationFrame(() => { el.focus(); el.setSelectionRange(a + 1, a + 1) })
  }
  return (
    <section className="stage">
      <form onSubmit={(e) => { e.preventDefault(); if (active.input.trim()) void app.submit(active.input) }}>
        <p id="instruction" className="eyebrow">{q.instruction}</p>
        <p id="prompt" className="prompt" lang={q.promptLang}>{q.prompt}</p>
        {q.context && <p id="context" className="muted" lang={q.contextLang}>{q.context}</p>}
        {q.facetId === 'meaning' && !feedback && <Speak text={entry.headword} label="Listen" quiet />}
        {q.choices ? (
          <div role="group" aria-labelledby="instruction" aria-describedby="prompt" className="choices">
            {q.choices.map((c) => (
              <button type="button" key={c} lang={q.choiceLang} disabled={!!feedback}
                className={feedback ? (q.accepted.includes(c) ? 'right' : active.input === c ? 'wrong' : '') : ''} onClick={() => void app.submit(c)}>{c}</button>
            ))}
          </div>
        ) : (
          <>
            <input ref={input} type="text" aria-labelledby="instruction" aria-describedby={q.context ? 'prompt context' : 'prompt'} lang={q.match === 'english' ? 'en' : 'de'}
              value={active.input} readOnly={!!feedback} maxLength={200} autoComplete="off" autoCorrect="off" autoCapitalize="off" spellCheck={false}
              onChange={(e) => app.setInput(e.target.value)} />
            {!feedback && q.match !== 'english' && (
              <div className="row keys">{['ä', 'ö', 'ü', 'ß', 'Ä', 'Ö', 'Ü'].map((c) => <button type="button" key={c} aria-label={`Insert ${c === c.toLowerCase() ? '' : 'capital '}${c}`} onClick={() => insert(c)}>{c}</button>)}</div>
            )}
            {!feedback && <button type="submit" className="primary big" disabled={!active.input.trim()}>Check</button>}
          </>
        )}
      </form>
      {!feedback && (
        <div className="row">
          <button type="button" className="quiet" onClick={() => { setHint(true); void app.assist('hint') }}>Hint</button>
          <button type="button" onClick={() => { setTip(true); void app.assist('tip') }}>Tip: see the answer</button>
        </div>
      )}
      <Dialog title="Tip" open={tip} onClose={() => { setTip(false); input.current?.focus() }}>
        <p className="word" lang={answerLang}>{answer}</p>
        <p>{q.choices ? 'Remember it, close this, then tap it yourself.' : 'Look at the spelling, close this, then write it yourself.'}</p>
        {answerLang === 'de' && <Speak text={answer} label="Listen" quiet />}
        <button type="button" className="primary big" onClick={() => setTip(false)}>Close</button>
      </Dialog>
      {!feedback && hint && <p className="notice">{q.hint}</p>}
      {!feedback && assistance.length > 0 && <p className="muted small">Help used: this answer will count as practice only.{assistance.includes('tip') && ' It comes back in a later round.'}</p>}
      <div role="status">{feedback && <FeedbackText active={active} entry={entry} again={again} />}</div>
      {feedback && <FeedbackActions active={active} entry={entry} />}
    </section>
  )
}

/** A grammar note does not explain a forgotten word; an example does. */
const WORD_RECALL = new Set(['headword', 'meaning', 'context'])

const NOTE = {
  capitalisation: 'Check the capital letter. German nouns start with one.',
  umlaut: 'Almost. Use ä, ö, ü or ß instead of ae, oe, ue or ss.',
  wrong_article_ignored: 'The article was not part of this question.',
  empty: null,
} as const

function FeedbackText({ active: { question: q, feedback, assistance }, entry, again }: { active: ActiveQuestion; entry: Entry; again: boolean }) {
  const f = feedback!
  const revealed = assistance.includes('reveal')
  const title = revealed ? 'Answer shown' : f.outcome === 'correct' ? 'Correct' : f.outcome === 'near_miss' ? 'Not yet: spelling' : 'Not yet'
  const back = again ? 'It comes back in this round.' : 'Move on. It comes back in a later round.'
  let result: string
  if (assistance.includes('tip') && f.outcome === 'correct') result = `Done with the tip. ${back} Then try without it.`
  else if (f.after === 'needs_practice') result = `This needs practice. ${back}`
  else if (f.practiceOnly) result = `Practice only. ${back}`
  else if (f.after === 'certified' && f.before === 'awaiting_delay') result = `Finished: right on two different days. Next review ${formatDate(f.state.dueAt!)}.`
  else if (f.after === 'certified' && f.before === 'review_due') result = `Review passed. Next review ${formatDate(f.state.dueAt!)}.`
  else if (f.after === 'certified') result = 'Already finished. The review date stays the same.'
  else if (f.before === 'awaiting_delay') result = 'Good practice. This question still comes back on another day.'
  else result = `Right once. Again from ${formatDateTime(eligibleAt(f.state.firstPass!.at))}.`
  return (
    <div className={`feedback ${f.outcome === 'correct' && !revealed ? 'good' : 'bad'}`}>
      <h2>{title}</h2>
      {(f.outcome !== 'correct' || revealed) && <p className="solution"><span className="hidden">Correct answer: </span><strong lang={q.choiceLang === 'en' || q.match === 'english' ? 'en' : 'de'}>{q.answer}</strong></p>}
      {f.note && NOTE[f.note] && <p>{NOTE[f.note]}</p>}
      {f.outcome !== 'correct' && (WORD_RECALL.has(q.facetId)
        ? <p><German>{entry.senses[0]!.exampleDe}</German> <span className="muted">{entry.senses[0]!.exampleEn}</span></p>
        : <p>{entry.explanation.summaryEn}</p>)}
      <p>{result}</p>
    </div>
  )
}

function FeedbackActions({ active: { question: q }, entry }: { active: ActiveQuestion; entry: Entry }) {
  const { app, pending } = useApp()
  const [why, setWhy] = useState(false)
  const sense = entry.senses[0]!
  return (
    <>
      <div className="row thumb">
        <NextButton />
        <button onClick={() => setWhy(true)}>Why?</button>
        {!entry.lesson && <Speak text={entry.headword} label="Listen" quiet />}
      </div>
      {/* Below the buttons: a line that comes and goes above them would move Continue under the finger. */}
      {app.backend.kind === 'firebase' && pending.length > 0 && <p className="muted small">Saved on this device, waiting for sync.</p>}
      <Dialog title={`Why? ${entry.headword}`} open={why} onClose={() => setWhy(false)}>
        <Explanation entry={entry} />
        <p><German>{sense.exampleDe}</German><br /><span className="muted">{sense.exampleEn}</span></p>
        <h3>Sources</h3><Sources entry={entry} />
        <div className="row"><button onClick={() => setWhy(false)}>Close</button><Link to={`/word/${entry.id}`}>Open the full page</Link></div>
      </Dialog>
      <ReportProblem entryId={entry.id} facetId={q.facetId} templateId={q.templateId} />
    </>
  )
}
