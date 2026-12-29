import { Link } from 'react-router'
import { useApp, useNow } from '../app/context.tsx'
import { countOutstanding, nextCheckpoint } from '../engine/planner.ts'
import { DAY } from '../engine/policy.ts'
import { Meter, Page } from '../ui/components.tsx'
import { formatDateTime, minutes, plural } from '../ui/labels.ts'
import { NextStep } from '../ui/NextStep.tsx'

export function Today() {
  const { app, corpus, snapshot, todayAttempts, corrected, backupAt } = useApp()
  const now = useNow()
  const view = app.view()
  const due = countOutstanding(view, corpus!, now)
  const next = nextCheckpoint(view, corpus!, now)
  const target = snapshot!.user.settings.sessionMinutes
  const spent = minutes(app.todayActiveMs())
  return (
    <Page title="Today">
      {corrected > 0 && <p className="notice">We corrected the word list, so {plural(corrected, 'word')} went back to practice. Your other results are unchanged.</p>}
      <NextStep />
      {app.backend.kind === 'local' && snapshot!.words.size >= 20 && now - (backupAt ?? 0) > 7 * DAY && (
        <p className="notice">{backupAt ? 'Your last backup is more than a week old.' : 'You have no backup yet.'} Your progress is only on this device. <Link to="/settings">Save a backup</Link></p>
      )}
      <section className="grid">
        <div className="card stat"><strong>{due}</strong><span>questions to review now</span></div>
        <div className="card stat"><strong>{todayAttempts.length}</strong><span>answers today</span></div>
        <div className="card stat"><strong>{next ? formatDateTime(next) : '—'}</strong><span>next questions open</span></div>
      </section>
      <section className="card">
        <Meter value={spent} max={target} label={`${spent} of ${target} minutes today`} />
        <p className="muted small">Your daily target. You can change it in Settings.</p>
      </section>
      <Link to="/tonight" className="card linkcard"><strong>Tonight</strong><span>A 5–10 minute review before sleep</span></Link>
      <Link to="/guide" className="card linkcard"><strong>How it works</strong><span>The plan, the levels and what the labels mean</span></Link>
    </Page>
  )
}
