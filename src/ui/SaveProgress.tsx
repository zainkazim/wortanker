import { useState } from 'react'
import { useApp } from '../app/context.tsx'
import { message } from '../app/controller.ts'
import { saveFile } from '../app/phone.ts'
import { plural } from './labels.ts'
import { progressReport } from './progressReport.ts'

/** Saves everything as JSON. The app can read it back. */
export function BackupButton({ onNote }: { onNote: (s: string) => void }) {
  const { app } = useApp()
  const save = async () => {
    try {
      const data = await app.exportData()
      if (await saveFile(`wortanker-export-${data.exportedAt.slice(0, 10)}.json`, JSON.stringify(data, null, 2)) === 'cancelled') { onNote('Backup not saved.'); return }
      await app.backupSaved()
      onNote(`Exported ${plural(data.attempts.length, 'confirmed answer')}${data.pendingNotConfirmed.length ? ` and ${data.pendingNotConfirmed.length} not yet confirmed` : ''}.`)
    } catch (e) { onNote(`Export failed: ${message(e)}`) }
  }
  return <button onClick={() => void save()}>{app.backend.kind === 'local' ? 'Save a backup' : 'Export my data'}</button>
}

export function SaveProgress() {
  const { app, corpus, snapshot, sessions } = useApp()
  const [note, setNote] = useState('')
  const report = async () => {
    try {
      const now = app.now()
      const done = await saveFile(`wortanker-progress-${new Date(now).toISOString().slice(0, 10)}.txt`, progressReport(snapshot!, corpus!, sessions, now))
      setNote(done === 'saved' ? 'Report saved.' : 'Report not saved.')
    } catch (e) { setNote(`Report failed: ${message(e)}`) }
  }
  return (
    <section className="card">
      <h2>Save your progress</h2>
      <p>The report is a text file to read or send. The backup is a JSON file with every answer, and the app can restore it.</p>
      <div className="row"><button className="primary" onClick={() => void report()}>Save a report</button><BackupButton onNote={setNote} /></div>
      <p role="status">{note}</p>
    </section>
  )
}
