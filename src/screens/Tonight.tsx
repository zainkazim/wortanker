import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router'
import { useApp, useNow } from '../app/context.tsx'
import { countOutstanding } from '../engine/planner.ts'
import { berlinDate } from '../engine/time.ts'
import { buildQuestion, templatesFor } from '../engine/questions.ts'
import { German, Page } from '../ui/components.tsx'
import { FACET_LABEL, plural, TONIGHT_LABEL } from '../ui/labels.ts'
import { FormTable, LessonText } from './Word.tsx'

export function Tonight() {
  const { app, corpus, tonight } = useApp()
  const navigate = useNavigate()
  const now = useNow()
  const [mode, setMode] = useState<'prompts' | 'study'>('prompts')
  const stale = tonight?.dateKey !== berlinDate(now)
  useEffect(() => { if (stale) void app.makeTonight() }, [app, stale])
  const study = () => { setMode('study'); void app.assist('dictionary') } // shows answers
  if (!tonight || stale) return <Page title="Tonight"><p>Choosing words…</p></Page>
  const due = countOutstanding(app.view(), corpus!, now)
  const canQuiz = app.planFor('tonight').length > 0
  return (
    <Page title="Tonight">
      <p>{plural(tonight.items.length, 'word')} for a 5–10 minute review. {plural(due, 'question')} waiting in total{due > 0 && ', and this set may not cover them all'}.</p>
      {tonight.items.length === 0 ? <p className="card">No words yet. Study a few in Today first.</p> : (
        <>
          {!tonight.hadMainSession && <p className="notice">You have not studied today, so these are older words.</p>}
          <div className="row">
            <button aria-pressed={mode === 'prompts'} onClick={() => setMode('prompts')}>Prompts only</button>
            <button aria-pressed={mode === 'study'} onClick={study}>Show answers</button>
            <button className="primary" disabled={!canQuiz} onClick={async () => { const id = await app.startRound('tonight'); if (id) navigate(`/practice/${id}`) }}>Short quiz</button>
          </div>
          <p className="muted small">Only the quiz counts. The two lists are for reading. No new words are added here.</p>
          <ul className="plain list">
            {tonight.items.map((i) => {
              const e = corpus!.entries.get(i.entryId)
              if (!e) return null
              return (
                <li key={i.entryId} className="card">
                  <p className="eyebrow">{TONIGHT_LABEL[i.reason]} · {i.facetIds.map((f) => FACET_LABEL[f]).join(', ')}</p>
                  {mode === 'prompts' ? <p>{(() => { const q = buildQuestion(e, i.facetIds[0]!, templatesFor(i.facetIds[0]!)[0]); return <><span>{q.instruction} </span><strong lang={q.promptLang}>{q.prompt}</strong></> })()}</p> : (
                    e.lesson ? <LessonText entry={e} /> : <><p className="listword"><German>{e.forms.article ? `${e.forms.article} ` : ''}{e.headword}</German></p><p>{e.senses[0]!.meaningEn}</p><FormTable entry={e} /><p lang="de">{e.senses[0]!.exampleDe}</p></>
                  )}
                </li>
              )
            })}
          </ul>
        </>
      )}
      <button onClick={() => void app.makeTonight()}>Refresh the set</button>
    </Page>
  )
}
