import { useState } from 'react'
import { Link } from 'react-router'
import { useApp } from '../app/context.tsx'
import { message } from '../app/controller.ts'
import { saveFile } from '../app/phone.ts'
import { HomeScreenSteps } from '../ui/HomeScreen.tsx'
import { Dialog, Page } from '../ui/components.tsx'
import { formatDateTime, plural } from '../ui/labels.ts'

export function DeleteButton({ label = 'Delete all my data' }: { label?: string }) {
  const { app } = useApp()
  const [open, setOpen] = useState(false)
  const [typed, setTyped] = useState('')
  const [stage, setStage] = useState('')
  const [error, setError] = useState('')
  const run = async () => {
    let at = ''
    setError('')
    try { await app.deleteEverything((s) => { at = s; setStage(s) }); setOpen(false) }
    catch (e) { setError(`Deletion stopped at “${at}”: ${message(e)}. Some data remains. Try again to finish.`) }
  }
  return (
    <>
      <button className="danger" onClick={() => setOpen(true)}>{label}</button>
      <Dialog title="Delete everything?" open={open} onClose={() => { setOpen(false); setTyped('') }}>
        <p>This removes every answer, result and setting. It cannot be undone. Export first if you want a copy.</p>
        <label>Type DELETE to confirm<input value={typed} onChange={(e) => setTyped(e.target.value)} autoComplete="off" /></label>
        <p role="status">{error || (stage && `Deleting: ${stage}`)}</p>
        <div className="row"><button className="danger" disabled={typed !== 'DELETE'} onClick={() => void run()}>Delete</button><button onClick={() => setOpen(false)}>Cancel</button></div>
      </Dialog>
    </>
  )
}

export function Settings() {
  const { app, account, snapshot, pending, lastSyncAt } = useApp()
  const [note, setNote] = useState('')
  const [file, setFile] = useState<File | null>(null)
  const [leaving, setLeaving] = useState(false)
  const s = snapshot!.user.settings
  const s0 = snapshot!.user.level
  const save = (patch: Partial<typeof s>) => app.saveSettings({ ...s, ...patch }).then(() => setNote('Saved.'), () => setNote('Not saved. Check your connection and try again.'))
  const download = async () => {
    try {
      const data = await app.exportData()
      if (await saveFile(`wortanker-export-${data.exportedAt.slice(0, 10)}.json`, JSON.stringify(data, null, 2)) === 'cancelled') { setNote('Backup not saved.'); return }
      await app.backupSaved()
      setNote(`Exported ${plural(data.attempts.length, 'confirmed answer')}${data.pendingNotConfirmed.length ? ` and ${data.pendingNotConfirmed.length} not yet confirmed` : ''}.`)
    } catch (e) { setNote(`Export failed: ${message(e)}`) }
  }
  const restore = async () => {
    try { const n = await app.restoreBackup(await file!.text()); setNote(`Restored ${plural(n, 'word')}.`); setFile(null) }
    catch (e) { setNote(`Nothing was changed. ${message(e)}`); setFile(null) }
  }
  const local = app.backend.kind === 'local'
  return (
    <Page title="Settings">
      <p role="status">{note}</p>
      <section className="card">
        <h2>Level</h2>
        <p>{s0 ? `You are on ${s0}.` : 'You have not chosen a level yet.'} Change it on your <Link to="/journey">roadmap</Link>, or read <Link to="/guide">how it works</Link>.</p>
      </section>
      <section className="card">
        <h2>Study</h2>
        <label>Daily target in minutes
          <select value={s.sessionMinutes} onChange={(e) => void save({ sessionMinutes: Number(e.target.value) })}>{[15, 30, 45, 60, 90].map((m) => <option key={m}>{m}</option>)}</select></label>
        <label className="check"><input type="checkbox" checked={s.sound} onChange={(e) => void save({ sound: e.target.checked })} /> Show listen buttons</label>
        <label className="check"><input type="checkbox" checked={s.reduceMotion} onChange={(e) => void save({ reduceMotion: e.target.checked })} /> Reduce motion</label>
        <p className="muted small">Days follow Berlin time. Reminders are off and not available in this version.</p>
      </section>
      <section className="card">
        <h2>Your data</h2>
        <p>{local ? 'Progress is stored only in this browser. Clearing browser data deletes it, so save a backup now and then. Use the same file to move your progress to another device.'
          : `Signed in as ${account!.label}. Last sync ${lastSyncAt ? formatDateTime(lastSyncAt) : 'not yet'}.`}</p>
        <p className="muted small">No microphone, location, contacts, advertising or tracking. Answers are scored on your device, so this is a private record, not a certificate.</p>
        <div className="row"><button onClick={() => void download()}>{local ? 'Save a backup' : 'Export my data'}</button>{local && <label className="filebutton">Restore a backup<input type="file" accept=".json,.txt,application/json,text/plain" onChange={(e) => { setFile(e.target.files?.[0] ?? null); e.target.value = '' }} /></label>}{!local && <button onClick={() => setLeaving(true)}>Sign out</button>}<DeleteButton /></div>
        <Dialog title="Restore this backup?" open={!!file} onClose={() => setFile(null)}>
          <p>{file?.name}</p>
          <p>{snapshot!.words.size ? `This replaces everything on this device, including your results for ${plural(snapshot!.words.size, 'word or lesson', 'words and lessons')}.` : 'This device has no results yet, so nothing is lost.'}</p>
          <div className="row"><button className="primary" onClick={() => void restore()}>Restore</button><button onClick={() => setFile(null)}>Cancel</button></div>
        </Dialog>
        <Dialog title="Sign out?" open={leaving} onClose={() => setLeaving(false)}>
          <p>{pending.length ? `${plural(pending.length, 'answer')} not yet synced will be lost. Go online first to keep them.` : 'Your progress is synced. Private data on this device will be cleared.'}</p>
          <div className="row"><button className={pending.length ? 'danger' : 'primary'} onClick={() => void app.signOut()}>Sign out</button><button onClick={() => setLeaving(false)}>Cancel</button></div>
        </Dialog>
      </section>
      <section className="card"><h2>Mistakes you reported</h2><p>See them, copy them or send them. They stay on this device until you delete them.</p><p><Link to="/reports">Your reports</Link></p></section>
      <section className="card"><h2>On your iPhone</h2><HomeScreenSteps /><p className="muted small">The icon keeps its own progress. To bring yours along, save a backup here and restore it there.</p></section>
      <p><Link to="/references">References and licences</Link></p>
    </Page>
  )
}
