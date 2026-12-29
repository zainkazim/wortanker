import { useEffect, useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router'
import { useApp, useNow } from '../app/context.tsx'
import { wordStatus, type WordDisplay } from '../engine/progress.ts'
import type { Level, PartOfSpeech } from '../engine/types.ts'
import { German, Page, Status } from '../ui/components.tsx'
import { plural, POS_LABEL, STATUS } from '../ui/labels.ts'

const PAGE = 50
const STATUSES: WordDisplay[] = ['not_introduced', 'learning', 'needs_practice', 'awaiting_delay', 'certified', 'review_due']

export function Dictionary() {
  const { app, corpus, snapshot } = useApp()
  const [params, setParams] = useSearchParams() // in the URL, so Back restores it
  const [shown, setShown] = useState(PAGE)
  const now = useNow()
  useEffect(() => { void app.assist('dictionary') }, [app])
  const [q, pos, level, status] = ['q', 'pos', 'level', 'status'].map((k) => params.get(k) ?? '') as [string, string, string, string]
  const set = (key: string, value: string) => {
    const next = new URLSearchParams(params)
    if (value) next.set(key, value); else next.delete(key)
    setParams(next, { replace: true })
    setShown(PAGE)
  }
  const results = useMemo(() => app.search(q, { ...(pos && { pos: pos as PartOfSpeech }), ...(level && { level: level as Level }) })
    .map((entry) => ({ entry, status: wordStatus(entry, snapshot!.words.get(entry.id), now) }))
    .filter((r) => !status || r.status === status), [app, q, pos, level, status, snapshot, now])
  const select = (label: string, key: string, value: string, options: [string, string][]) => (
    <label>{label}<select value={value} onChange={(e) => set(key, e.target.value)}><option value="">All</option>{options.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select></label>
  )
  return (
    <Page title="Dictionary">
      <label>Search in German or English<input type="search" value={q} onChange={(e) => set('q', e.target.value)} autoComplete="off" /></label>
      <div className="row filters">
        {select('Type', 'pos', pos, Object.entries(POS_LABEL).filter(([k]) => k !== 'other'))}
        {select('Level', 'level', level, [['A1', 'A1'], ['A2', 'A2'], ['B1', 'B1']])}
        {select('Status', 'status', status, STATUSES.map((s) => [s, STATUS[s].label]))}
      </div>
      <p role="status" className="muted">{plural(results.length, 'word')} of {corpus!.entries.size} published ({corpus!.manifest.plannedEntries.toLocaleString('en-GB')} planned)</p>
      <ul className="plain list">
        {results.slice(0, shown).map(({ entry: e, status: s }) => (
          <li key={e.id}><Link to={`/word/${e.id}`} className="card linkcard">
            <span><German className="listword">{e.forms.article ? `${e.forms.article} ` : ''}{e.headword}</German><br />{e.senses[0]!.meaningEn}</span>
            <span className="end">{e.batchId > snapshot!.user.introducedThrough ? <span className="status">Browse only</span> : <Status value={s} />}</span>
          </Link></li>
        ))}
      </ul>
      {results.length === 0 && <p>No word found. Try a shorter search, or clear the filters.</p>}
      {results.length > shown && <button onClick={() => setShown(shown + PAGE)}>Show more</button>}
    </Page>
  )
}
