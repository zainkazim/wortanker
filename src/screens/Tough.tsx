import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { useApp, useNow } from '../app/context.tsx'
import { toughEntries } from '../engine/planner.ts'
import { wordStatus } from '../engine/progress.ts'
import type { Entry } from '../engine/types.ts'
import { German, Icon, Page, STAR, Status } from '../ui/components.tsx'
import { plural } from '../ui/labels.ts'

/** The learner's own list of hard words. */
export function Tough() {
  const { app, corpus, snapshot } = useApp()
  const navigate = useNavigate()
  const now = useNow()
  const [removed, setRemoved] = useState<Entry | null>(null)
  useEffect(() => { void app.assist('dictionary') }, [app]) // the list shows answers
  const view = app.view()
  const words = toughEntries(view, corpus!).sort((a, b) => a.headword.localeCompare(b.headword, 'de'))
  const round = new Set(app.planFor('tough').map((i) => i.entryId)).size
  const toggle = async (e: Entry, off: boolean) => { await app.toggleTough(e.id); setRemoved(off ? e : null) }
  return (
    <Page title="Tough words">
      {words.length === 0 ? <p className="card">Nothing here yet. Tap <strong>Tough word</strong> on any word that is hard for you. You find the button on new words, after an answer and in the <Link to="/dictionary">dictionary</Link>.</p> : (
        <>
          <button className="primary big" onClick={async () => { const id = await app.startRound('tough'); if (id) navigate(`/practice/${id}`) }}>Practise {plural(round, 'word')}</button>
          <p className="muted small">{plural(words.length, 'word')} on your list. {words.length > round && 'Each round brings the next ones. '}Tap the star to take a word off.</p>
        </>
      )}
      <p role="status">{removed && <>{removed.headword} is off your list. <button className="quiet" onClick={() => void toggle(removed, false)}>Undo</button></>}</p>
      {words.length > 0 && <ul className="plain rows">
        {words.map((e) => {
          const status = wordStatus(e, snapshot!.words.get(e.id), now)
          return (
            <li key={e.id} className="withbutton">
              <Link to={`/word/${e.id}`} className="linkcard">
                <span><German className="listword">{e.forms.article ? `${e.forms.article} ` : ''}{e.headword}</German><br /><span className="muted">{e.senses[0]!.meaningEn}</span></span>
                <span className="end">{status === 'not_introduced' ? <span className="muted small">{e.level}</span> : <Status value={status} />}</span>
              </Link>
              <button className="star" aria-label={`Take ${e.headword} off the list`} onClick={() => void toggle(e, true)}><Icon d={STAR} /></button>
            </li>
          )
        })}
      </ul>}
    </Page>
  )
}
