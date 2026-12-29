import { useEffect, useRef, useState } from 'react'
import { Link, Navigate, useNavigate, useParams } from 'react-router'
import { useApp } from '../app/context.tsx'
import type { ActiveQuestion } from '../app/controller.ts'
import { eligibleAt } from '../engine/time.ts'
import type { Entry } from '../engine/types.ts'
import { Dialog, Explanation, German, Page, ReportProblem, Sources, Speak } from '../ui/components.tsx'
import { Difficulty } from '../ui/plan.tsx'
import { FACET_LABEL, formatDate, formatDateTime } from '../ui/labels.ts'
import { FormTable, LessonText } from './Word.tsx'

export function Practice() {
  const { app, corpus, draft } = useApp()
  const { sessionId } = useParams()
  const navigate = useNavigate()
  if (!draft || draft.session.id !== sessionId) return <Navigate to="/today" replace />

  const item = draft.queue[0]
  const left = draft.queue.filter((i) => i.kind === 'question').length
  const leave = () => { void app.saveSession(); navigate('/today') }

  if (!item) {
    const more = app.planFor('today').length > 0
    return (
      <Page title="Round finished">
        <section className="card">
          <p>{draft.done} answers in this round. {draft.session.correct} of {draft.session.answered} correct without help in this session.</p>
          <p>A correct answer counts once today. You will get these words again on another day, and then they are finished.</p>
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
    <Page title="Practice">
      <div className="row between">
        <span>{left} left in this round</span>
        <button className="quiet" onClick={leave}>Pause</button>
      </div>
      {item.kind === 'introduce' ? <StudyCard key={entry.id} entry={entry} />
        : draft.active && <QuestionCard key={`${draft.done}-${draft.active.question.templateId}-${entry.id}`} active={draft.active} entry={entry} />}
    </Page>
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
    <section className="card" aria-label="Grammar lesson">
      <p className="eyebrow">Grammar lesson</p>
      <p className="word lessontitle">{entry.headword}</p>
      <LessonText entry={entry} />
      <p className="muted small">Exception: {entry.explanation.exceptions}</p>
      <div className="thumb"><NextButton big /></div>
    </section>
  )
  return (
    <section className="card" aria-label="New word">
      <p className="eyebrow">New word</p>
      <p className="word"><German>{entry.forms.article ? `${entry.forms.article} ` : ''}{entry.headword}</German></p>
      <p className="meaning">{sense.meaningEn}</p>
      <Speak text={`${entry.forms.article ?? ''} ${entry.headword}`} label="Listen" />
      <FormTable entry={entry} />
      <p><German>{sense.exampleDe}</German><br /><span className="muted">{sense.exampleEn}</span></p>
      <p>{entry.explanation.summaryEn}</p>
      <p><Difficulty entry={entry} why /></p>
      <div className="thumb"><NextButton big /></div>
    </section>
  )
}

function QuestionCard({ active, entry }: { active: ActiveQuestion; entry: Entry }) {
  const { app } = useApp()
  const { question: q, feedback, assistance } = active
  const input = useRef<HTMLInputElement>(null)
  useEffect(() => { window.scrollTo(0, 0) }, [])
  const [hint, setHint] = useState(assistance.includes('hint'))
  useEffect(() => { if (!feedback) input.current?.focus() }, [feedback])

  const insert = (c: string) => {
    const el = input.current!
    const [a, b] = [el.selectionStart ?? el.value.length, el.selectionEnd ?? el.value.length]
    app.setInput(el.value.slice(0, a) + c + el.value.slice(b))
    requestAnimationFrame(() => { el.focus(); el.setSelectionRange(a + 1, a + 1) })
  }
  return (
    <section className="card">
      <p className="eyebrow">{FACET_LABEL[q.facetId]}</p>
      <form onSubmit={(e) => { e.preventDefault(); if (active.input.trim()) void app.submit(active.input) }}>
        <p id="instruction">{q.instruction}</p>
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
          <button type="button" className="quiet" onClick={() => void app.assist('reveal')}>Show answer</button>
        </div>
      )}
      {!feedback && hint && <p className="notice">{q.hint}</p>}
      {!feedback && assistance.length > 0 && <p className="muted small">Help used: this answer will count as practice only.</p>}
      <div role="status">{feedback && <FeedbackText active={active} entry={entry} />}</div>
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

function FeedbackText({ active: { question: q, feedback, assistance }, entry }: { active: ActiveQuestion; entry: Entry }) {
  const f = feedback!
  const revealed = assistance.includes('reveal')
  const title = revealed ? 'Answer shown' : f.outcome === 'correct' ? 'Correct' : f.outcome === 'near_miss' ? 'Not yet: spelling' : 'Not yet'
  let result: string
  if (f.after === 'needs_practice') result = 'This needs practice. It will come back with a different question.'
  else if (f.practiceOnly) result = 'Practice only. It will come back later in this round.'
  else if (f.after === 'certified' && f.before === 'awaiting_delay') result = `Finished: right on two different days. Next review ${formatDate(f.state.dueAt!)}.`
  else if (f.after === 'certified' && f.before === 'review_due') result = `Review passed. Next review ${formatDate(f.state.dueAt!)}.`
  else if (f.after === 'certified') result = 'Already finished. The review date stays the same.'
  else if (f.before === 'awaiting_delay') result = 'Good practice. This question still comes back on another day.'
  else result = `Right once. The app asks again from ${formatDateTime(eligibleAt(f.state.firstPass!.at))}.`
  return (
    <div className={`feedback ${f.outcome === 'correct' && !revealed ? 'good' : 'bad'}`}>
      <h2>{title}</h2>
      {(f.outcome !== 'correct' || revealed) && <p>Correct answer: <strong lang={q.choiceLang === 'en' || q.match === 'english' ? 'en' : 'de'}>{q.answer}</strong></p>}
      {f.outcome === 'wrong' && !revealed && f.normalised && <p className="muted">You wrote: {f.normalised}</p>}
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
