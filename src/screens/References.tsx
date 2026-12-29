import { Link } from 'react-router'
import { useApp } from '../app/context.tsx'
import { isLesson } from '../engine/levels.ts'
import { Page, Sources } from '../ui/components.tsx'

const PROVIDERS: [string, string, string][] = [
  ['Goethe-Institut B1 word list', 'https://www.goethe.de/pro/relaunch/prf/de/Goethe-Zertifikat_B1_Wortliste.pdf', 'Checks the range of words. Nothing is copied from it.'],
  ['telc Deutsch B1', 'https://www.telc.net/sprachpruefungen/deutsch/zertifikat-deutsch-telc-deutsch-b1/', 'Exam format and free practice test.'],
  ['DW Nicos Weg workbook (PDF)', 'https://static.dw.com/downloads/60009272/nicos-weg-a1-b1-arbeitsbuch.pdf', 'Optional free course, A1 to B1.'],
  ['SCHUBERT grammar books', 'https://www.schubert-verlag.de/abc-grammatik.php', 'Grammar reference. Their exercises may not be reused, so none are.'],
  ['Wiktionary (German)', 'https://de.wiktionary.org/', 'Used to compare word forms. No text is copied.'],
]

export function References() {
  const { corpus } = useApp()
  const all = [...corpus!.entries.values()]
  const entries = all.filter((e) => !isLesson(e))
  const checked = entries.filter((e) => e.sources.some((s) => s.role === 'fact_verification')).length
  const reviewed = entries.filter((e) => e.review.status === 'approved').length
  return (
    <Page title="References">
      <section className="card">
        <h2>About this word list</h2>
        <p>Version {corpus!.manifest.corpusVersion}. Meanings, examples and explanations were written for this app.</p>
        <p>{checked} of {entries.length} words have forms compared with a source. {reviewed} of {entries.length} have been approved by a language reviewer.</p>
        <p>The {all.length - entries.length} grammar lessons were written for this app and also wait for review.</p>
        <p>No publisher or exam provider listed here endorses this app.</p>
      </section>
      <section className="card">
        <h2>Providers</h2>
        <p className="muted small">Links open in this tab. Your place is saved; use Back to return. You never need them to study.</p>
        <ul className="plain checks">{PROVIDERS.map(([t, u, d]) => <li key={u}><a href={u}>{t}</a><div className="muted small">{d}</div></li>)}</ul>
      </section>
      <section className="card">
        <h2>Sources by word</h2>
        {entries.map((e) => <details key={e.id}><summary lang="de">{e.headword}</summary><Sources entry={e} /><Link to={`/word/${e.id}`}>Open word</Link></details>)}
      </section>
    </Page>
  )
}
