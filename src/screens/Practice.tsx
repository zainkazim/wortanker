import { useEffect, useRef, useState } from 'react'
import { Link, Navigate, useNavigate, useParams } from 'react-router'
import { useApp } from '../app/context.tsx'
import type { ActiveQuestion } from '../app/controller.ts'
import { comesBack } from '../engine/planner.ts'
import { activeBatch, wordIds } from '../engine/levels.ts'
import { dayStreak, isFinished, sittingResult, wordStatus } from '../engine/progress.ts'
import { tipFor } from '../engine/evaluate.ts'
import { nextCheck } from '../engine/word.ts'
import type { Entry } from '../engine/types.ts'
import { Dialog, Explanation, German, Meter, Page, ReportProblem, Sources, Speak, ToughButton } from '../ui/components.tsx'
import { Difficulty } from '../ui/plan.tsx'
import { formatDate, plural } from '../ui/labels.ts'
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
            {draft.kind === 'tough' ? <button className="primary" onClick={() => { void app.endSession(); navigate('/tough') }}>Back to my tough words</button>
              : more && <button className="primary" onClick={() => void app.startRound('today')}>Next round</button>}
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
      {item.kind === 'introduce' ? <StudyCard key={entry.id} entry={entry} />
        : draft.active && <QuestionCard again={comesBack(item, draft.active.assistance)} key={`${draft.done}-${draft.active.question.templateId}-${entry.id}`} active={draft.active} entry={entry} />}
    </Page>
  )
}

/** Shows what the sitting brought, with the words themselves. */
function Achieved() {
  const { app, corpus, snapshot, sessions, draft } = useApp()
  const now = app.now()
  const view = app.view()
  const { met, finished } = sittingResult(view, corpus!, draft!.session.startedAt)
  const days = dayStreak([...sessions, draft!.session], now)
  const ids = wordIds(corpus!, activeBatch(snapshot!.user, corpus!.manifest)!)
  const done = ids.filter((id) => isFinished(wordStatus(corpus!.entries.get(id)!, view.words.get(id), now))).length
  const list = (title: string, words: Entry[]) => words.length > 0 && <><h2>{title}</h2><p><German>{words.map((e) => e.headword).join(' · ')}</German></p></>
  return (
    <>
      {list('✓ Finished', finished)}
      {list('New for you', met)}
      <Meter value={done} max={ids.length} label={`${done} of ${ids.length} words finished in this stage`} />
      <p><strong>{plural(days, 'day')} in a row.</strong> New words get finished tomorrow.</p>
    </>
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
      <div className="row"><Speak text={`${entry.forms.article ?? ''} ${entry.headword}`} label="Listen" /><ToughButton entry={entry} /></div>
      <p className="example"><German>{sense.exampleDe}</German><br /><span className="muted">{sense.exampleEn}</span></p>
      <FormTable entry={entry} />
      <details><summary>Good to know</summary><p>{entry.explanation.summaryEn}</p><p><Difficulty entry={entry} why /></p></details>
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
  wrong_article: 'The word is right, the article is not. Learn them together.',
  incomplete: 'Almost. One part is missing: der, die, das for a noun, hat or ist for the Perfekt.',
  empty: null,
} as const

function FeedbackText({ active: { question: q, feedback, assistance }, entry, again }: { active: ActiveQuestion; entry: Entry; again: boolean }) {
  const { app } = useApp()
  const now = app.now()
  const f = feedback!
  const revealed = assistance.includes('reveal')
  const title = revealed ? 'Answer shown' : f.outcome === 'correct' ? 'Correct' : f.outcome === 'near_miss' ? (f.note === 'incomplete' ? 'Almost' : 'Not yet: spelling') : 'Not yet'
  const back = again ? 'It comes back in this round.' : 'Move on. It comes back in a later round.'
  let result: string
  if (f.unrecorded && f.outcome === 'correct' && !f.practiceOnly) result = 'Right. Its stage is not open yet, so this was only practice.'
  else if (assistance.includes('tip') && f.outcome === 'correct') result = `Done with the tip. ${back} Then try without it.`
  else if (f.after === 'needs_practice') result = `This needs practice. ${back}`
  else if (f.practiceOnly) result = `Practice only. ${back}`
  else {
    const facets = { ...app.view().words.get(entry.id)?.facets, [q.facetId]: f.state }
    const next = nextCheck(entry, facets, now)
    if (q.facetId === 'headword' && f.after === 'certified' && f.before === 'awaiting_delay') result = `Finished! You know this word. It comes back ${formatDate(next.at)}.`
    else if (q.facetId === 'headword' && f.after === 'awaiting_delay') result = f.before === 'awaiting_delay' ? 'Good practice.' : 'Right. Once more tomorrow, then it is finished.'
    else if (next.at > now) result = `Right. The word comes back ${formatDate(next.at)}.`
    else result = 'Right.'
  }
  return (
    <div className={`feedback ${f.outcome === 'correct' && !revealed ? 'good' : 'bad'}`}>
      <h2>{title}</h2>
      {(f.outcome !== 'correct' || revealed) && <p className="solution"><span className="hidden">Correct answer: </span><strong lang={q.choiceLang === 'en' || q.match === 'english' ? 'en' : 'de'}>{q.answer}</strong></p>}
      {f.note && NOTE[f.note] && <p>{NOTE[f.note]}</p>}
      {f.outcome !== 'correct' && (WORD_RECALL.has(q.facetId)
        ? <p><German>{entry.senses[0]!.exampleDe}</German> <span className="muted">{entry.senses[0]!.exampleEn}</span></p>
        : <p>{entry.explanation.summaryEn}</p>)}
      <p>{result}</p>
      {q.facetId === 'headword' && <FormTable entry={entry} />}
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
        <ToughButton entry={entry} small />
        <button onClick={() => setWhy(true)}>Why?</button>
        {!entry.lesson && <Speak text={entry.headword} label="Listen" quiet small />}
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
