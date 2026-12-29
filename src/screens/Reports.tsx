import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import { useApp } from '../app/context.tsx'
import { shareText } from '../app/phone.ts'
import type { ContentReport } from '../engine/types.ts'
import { Dialog, Page } from '../ui/components.tsx'
import { FACET_LABEL, formatDateTime, plural } from '../ui/labels.ts'
import { reportText } from '../ui/reports.ts'

/** Every mistake the learner reported, ready to copy or send. */
export function Reports() {
  const { app, corpus } = useApp()
  const [list, setList] = useState<ContentReport[] | null>(null)
  const [note, setNote] = useState('')
  const [remove, setRemove] = useState<ContentReport | null>(null)
  useEffect(() => { app.reports().then(setList, () => { setList([]); setNote('The reports could not be read. Close the app and open it again.') }) }, [app])
  if (!list) return <Page title="Your reports"><p>Loading…</p></Page>
  const text = reportText(list, corpus!)
  const copy = async () => { try { await navigator.clipboard.writeText(text); setNote('Copied. Paste it into a message.') } catch { setNote('Copying did not work. Use Send instead.') } }
  const send = async () => { const r = await shareText(text); setNote(r === 'cancelled' ? 'Not sent.' : r === 'saved' ? 'Saved as a file.' : 'Handed over.') }
  const del = async () => {
    try { await app.deleteReport(remove!.id); setList(list.filter((r) => r.id !== remove!.id)); setNote('Report deleted.') } catch { setNote('The report could not be deleted.') }
    setRemove(null)
  }
  return (
    <Page title="Your reports">
      <p role="status">{note}</p>
      {list.length === 0 ? <p className="card">No reports yet. Tap “Report a mistake” on a word or under an answer.</p> : (
        <>
          <p>{plural(list.length, 'report')} on this device. They stay here until you delete them, and they are part of your backup. Nobody else sees them unless you send them.</p>
          <div className="row"><button className="primary" onClick={() => void copy()}>Copy all</button><button onClick={() => void send()}>Send</button></div>
          <ul className="plain list">
            {list.map((r) => {
              const e = corpus!.entries.get(r.entryId)
              return (
                <li key={r.id} className="card">
                  <p className="eyebrow">{formatDateTime(r.createdAt)}{r.facetId && ` · ${FACET_LABEL[r.facetId] ?? r.facetId}`}</p>
                  {e ? <p className="listword"><Link to={`/word/${e.id}`} lang={e.lesson ? 'en' : 'de'}>{e.forms.article ? `${e.forms.article} ` : ''}{e.headword}</Link></p> : <p className="listword">{r.entryId}</p>}
                  <p className="wrap">{r.reason}</p>
                  {app.backend.kind === 'local' && <button className="danger" onClick={() => setRemove(r)}>Delete</button>}
                </li>
              )
            })}
          </ul>
        </>
      )}
      <Dialog title="Delete this report?" open={!!remove} onClose={() => setRemove(null)}>
        <p className="wrap">{remove?.reason}</p>
        <div className="row"><button className="danger" onClick={() => void del()}>Delete</button><button onClick={() => setRemove(null)}>Cancel</button></div>
      </Dialog>
    </Page>
  )
}
