import { useEffect } from 'react'
import { useNavigate, useParams } from 'react-router'
import { useApp, useNow } from '../app/context.tsx'
import { stageNo } from '../engine/levels.ts'
import { displayStatus } from '../engine/reducer.ts'
import { eligibleAt } from '../engine/time.ts'
import type { Entry } from '../engine/types.ts'
import { Explanation, German, Page, ReportProblem, Sources, Speak, Status } from '../ui/components.tsx'
import { Difficulty } from '../ui/plan.tsx'
import { FACET_LABEL, formatDate, formatDateTime, POS_LABEL } from '../ui/labels.ts'

const GOVERNS = { accusative: 'accusative', dative: 'dative', two_way: 'accusative (where to?) or dative (where?)', genitive: 'genitive' }

export function FormTable({ entry: { forms: f, headword, partOfSpeech } }: { entry: Entry }) {
  const rows: [string, string][] = []
  const add = (label: string, v: string | null | undefined) => { if (v) rows.push([label, v]) }
  if (partOfSpeech === 'noun') {
    if (f.pluralApplicability === 'plural_only') add('Plural', `die ${headword} (plural only)`)
    else add('Plural', f.pluralApplicability === 'none' ? 'no ordinary plural' : `die ${f.plural}`)
  }
  add('du', f.presentDu); add('er / sie / es', f.presentEr)
  if (f.participle) add('Perfekt', `${f.auxiliary === 'sein' ? 'ist' : f.auxiliary === 'both' ? 'hat / ist' : 'hat'} ${f.participle}`)
  add('Präteritum (ich)', f.preteritum); add('Comparative', f.comparative)
  add('Superlative', f.superlative && `am ${f.superlative}`)
  add('Case', f.governs && GOVERNS[f.governs])
  if (rows.length === 0) return null
  return <table className="forms"><tbody>{rows.map(([k, v]) => <tr key={k}><th scope="row">{k}</th><td lang={/plural only|no ordinary|accusative|dative|genitive/.test(v) ? undefined : 'de'}>{v}</td></tr>)}</tbody></table>
}

export function LessonText({ entry }: { entry: Entry }) {
  return (
    <>
      <p className="meaning">{entry.explanation.summaryEn}</p>
      <ul>{entry.lesson!.points.map((p) => <li key={p}>{p}</li>)}</ul>
      <h3>Examples</h3>
      <ul className="plain checks">{entry.lesson!.examples.map(([de, en]) => <li key={de}><German>{de}</German><br /><span className="muted">{en}</span></li>)}</ul>
    </>
  )
}

export function Word() {
  const { app, corpus, snapshot } = useApp()
  const { id } = useParams()
  const navigate = useNavigate()
  const now = useNow()
  useEffect(() => { void app.assist('dictionary') }, [app]) // looking a word up during a question is help
  const entry = corpus!.entries.get(id ?? '')
  if (!entry) return <Page title="Word not found"><button onClick={() => navigate('/dictionary')}>Open dictionary</button></Page>

  const word = snapshot!.words.get(entry.id)
  const locked = !snapshot!.user.opened.includes(entry.batchId)
  const related = [...corpus!.entries.values()].filter((e) => e.id !== entry.id && e.partOfSpeech === entry.partOfSpeech && e.explanation.summaryEn === entry.explanation.summaryEn).slice(0, 5)
  return (
    <Page title={`${entry.forms.article ? `${entry.forms.article} ` : ''}${entry.headword}`}>
      <button className="quiet" onClick={() => navigate(-1)}>← Back</button>
      {locked && <p className="notice">This is from {entry.level}, stage {stageNo(corpus!.manifest, entry.batchId)}, which you have not opened yet. You can read it now and learn it when you get there.</p>}
      {entry.publicationStatus === 'suspended' && <p className="notice">We are correcting this word. Questions for this word are paused.</p>}
      <section className="card">
        <p className="eyebrow">{POS_LABEL[entry.partOfSpeech]} · {entry.level} · stage {stageNo(corpus!.manifest, entry.batchId)}</p>
        {entry.lesson ? <LessonText entry={entry} /> : entry.senses.map((s) => (
          <div key={s.id}><p className="meaning">{s.meaningEn}</p><p className="example"><German>{s.exampleDe}</German><br /><span className="muted">{s.exampleEn}</span></p></div>
        ))}
        {!entry.lesson && <Speak text={`${entry.forms.article ?? ''} ${entry.headword}. ${entry.senses[0]!.exampleDe}`} label="Listen" />}
        <FormTable entry={entry} />
        <details><summary>Good to know</summary>{!entry.lesson && <p><Difficulty entry={entry} why /></p>}<Explanation entry={entry} /></details>
      </section>
      <section className="card">
        <h2>What you need to get right</h2>
        <ul className="plain checks">
          {entry.requiredFacetIds.map((f) => {
            const s = word?.facets[f]
            const d = displayStatus(s, now)
            return (
              <li key={f}>
                <strong>{FACET_LABEL[f]}</strong> <Status value={d} />
                {d === 'awaiting_delay' && <span className="muted small"> opens {formatDateTime(eligibleAt(s!.firstPass!.at))}</span>}
                {d === 'certified' && <span className="muted small"> next review {formatDate(s!.dueAt!)}</span>}
                {s?.lastError && <div className="muted small">Last mistake {formatDate(s.lastError.at)}: {s.lastError.kind === 'revealed' ? 'answer shown' : s.lastError.kind === 'content_changed' ? 'the entry was corrected' : `“${s.lastError.answer || '—'}”`}</div>}
              </li>
            )
          })}
        </ul>
      </section>
      {related.length > 0 && <section className="card"><h2>Same pattern</h2><p>{related.map((e) => <button key={e.id} className="quiet" lang="de" onClick={() => navigate(`/word/${e.id}`)}>{e.headword}</button>)}</p></section>}
      <section className="card">
        <h2>Sources</h2><Sources entry={entry} />
        <p className="muted small">{entry.review.status === 'approved' ? `Reviewed by ${entry.review.reviewer} on ${entry.review.reviewedAt}.` : 'Draft: not yet checked by a German-language reviewer.'}</p>
        <ReportProblem entryId={entry.id} />
      </section>
    </Page>
  )
}
