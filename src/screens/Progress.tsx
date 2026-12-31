import { useState } from 'react'
import { Link } from 'react-router'
import { useApp, useNow } from '../app/context.tsx'
import { countLevels, countProgress } from '../engine/progress.ts'
import { displayStatus } from '../engine/reducer.ts'
import { FACET_IDS, type FacetDisplay } from '../engine/types.ts'
import { Meter, Page, Status } from '../ui/components.tsx'
import { FACET_LABEL, formatDate, minutes, plural, STATUS } from '../ui/labels.ts'
import { SaveProgress } from '../ui/SaveProgress.tsx'

const COLUMNS: FacetDisplay[] = ['not_started', 'learning', 'needs_practice', 'awaiting_delay', 'review_due', 'certified']

export function Progress() {
  const { corpus, snapshot, sessions, pending, rejected } = useApp()
  const now = useNow()
  const [onlyOpen, setOnlyOpen] = useState(true)
  const c = countProgress(snapshot!, corpus!, now)
  const mistakes = [...snapshot!.words.values()].flatMap((w) => Object.entries(w.facets).filter(([, s]) => s.errorCount > 0)
    .map(([f, s]) => ({ w, f: f as keyof typeof FACET_LABEL, s, d: displayStatus(s, now) })))
    .filter((m) => !onlyOpen || m.d === 'needs_practice' || m.d === 'review_due')
    .sort((a, b) => b.s.errorCount - a.s.errorCount || (b.s.lastError?.at ?? 0) - (a.s.lastError?.at ?? 0))
  return (
    <Page title="Progress">
      {pending.length > 0 && <p className="muted">{plural(pending.length, 'answer')} waiting for sync.</p>}
      {rejected > 0 && <p className="notice">{plural(rejected, 'answer')} could not be accepted because the stage was not open. {rejected === 1 ? 'It is' : 'They are'} kept in your export.</p>}
      <section className="card">
        <h2>Your road</h2>
        {countLevels(snapshot!, corpus!, now).map((l) => <Meter key={l.level} value={l.finished} max={l.words} label={`${l.level}: ${l.finished} of ${l.words.toLocaleString('en')} words finished, ${l.started} started`} />)}
      </section>
      <section className="grid">
        {([[c.introduced, `of ${c.published} words studied`], [c.recognised, 'meanings recognised'], [c.recalled, 'German words recalled'],
          [c.certifiedCurrent, 'words finished, none due'], [c.lessonsDone, 'grammar lessons finished'], [c.needAttention, 'words or lessons to review']] as const).map(([n, l]) => <div key={l} className="card stat"><strong>{n}</strong><span>{l}</span></div>)}
      </section>
      <SaveProgress />
      <section className="card">
        <h2>Mistakes</h2>
        <label className="check"><input type="checkbox" checked={onlyOpen} onChange={(e) => setOnlyOpen(e.target.checked)} /> Only words that still need work</label>
        {mistakes.length === 0 ? <p>{onlyOpen ? 'No open mistakes.' : 'No mistakes yet.'}</p> : (
          <ul className="plain checks">{mistakes.map((m) => (
            <li key={m.w.entryId + m.f}><Link to={`/word/${m.w.entryId}`} lang="de">{corpus!.entries.get(m.w.entryId)?.headword ?? m.w.entryId}</Link> · {FACET_LABEL[m.f]} <Status value={m.d} />
              <div className="muted small">{plural(m.s.errorCount, 'mistake')}, last {formatDate(m.s.lastError!.at)}{m.s.lastError!.answer && `: “${m.s.lastError!.answer}”`}</div></li>
          ))}</ul>
        )}
      </section>
      <section className="card">
        <h2>Study history</h2>
        {sessions.length === 0 ? <p>No sessions yet.</p> : (
          <ul className="plain">{[...sessions].sort((a, b) => b.startedAt - a.startedAt).slice(0, 14).map((s) => <li key={s.id}>{formatDate(s.startedAt)}: {minutes(s.activeMs)} min, {plural(s.answered, 'answer')}, {s.correct} correct without help</li>)}</ul>
        )}
      </section>
      <details className="card"><summary>By type of question</summary>
        <div className="scroll" tabIndex={0} role="region" aria-label="Questions by status">
          <table className="heat">
            <thead><tr><th scope="col">Question</th>{COLUMNS.map((s) => <th key={s} scope="col">{STATUS[s].label}</th>)}</tr></thead>
            <tbody>{FACET_IDS.filter((f) => c.facets[f]).map((f) => <tr key={f}><th scope="row">{FACET_LABEL[f]}</th>{COLUMNS.map((s) => <td key={s} className={c.facets[f]![s] ? `status-${s}` : ''}>{c.facets[f]![s] ?? 0}</td>)}</tr>)}</tbody>
          </table>
        </div>
        {c.introduced === 0 && <p>Nothing here yet. Start with <Link to="/today">Today</Link>.</p>}
      </details>
    </Page>
  )
}
