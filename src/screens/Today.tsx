import { Link } from 'react-router'
import { useApp, useNow } from '../app/context.tsx'
import { countOutstanding, nextCheckpoint } from '../engine/planner.ts'
import { DAY, POLICY } from '../engine/policy.ts'
import { Meter, Page } from '../ui/components.tsx'
import { formatDateTime, plural } from '../ui/labels.ts'
import { newWordsToday, NextStep } from '../ui/NextStep.tsx'

export function Today() {
  const { app, corpus, snapshot, todayAttempts, corrected, backupAt } = useApp()
  const now = useNow()
  const view = app.view()
  const due = countOutstanding(view, corpus!, now)
  const next = nextCheckpoint(view, corpus!, now)
  const fresh = newWordsToday(view, corpus!, now)
  return (
    <Page title="Today">
      {corrected > 0 && <p className="notice">We corrected the word list, so {plural(corrected, 'word')} went back to practice. Your other results are unchanged.</p>}
      <NextStep />
      {app.backend.kind === 'local' && snapshot!.words.size >= 20 && now - (backupAt ?? 0) > 7 * DAY && (
        <p className="notice">{backupAt ? 'Your last backup is more than a week old.' : 'You have no backup yet.'} Your progress is only on this device. <Link to="/settings">Save a backup</Link></p>
      )}
      <section className="grid">
        <div className="card stat"><strong>{due}</strong><span>words to review now</span></div>
        <div className="card stat"><strong>{todayAttempts.length}</strong><span>answers today</span></div>
        <div className="card stat"><strong>{next ? formatDateTime(next) : '—'}</strong><span>next words open</span></div>
      </section>
      <section className="card">
        <Meter value={Math.min(fresh, POLICY.newPerDay)} max={POLICY.newPerDay} label={`${fresh} of ${POLICY.newPerDay} new words today`} />
      </section>
      <Link to="/tough" className="card linkcard"><strong>Tough words</strong><span>{snapshot!.user.tough?.length ? `${plural(snapshot!.user.tough.length, 'word')} on your list` : 'Your own list'}</span></Link>
      <Link to="/tonight" className="card linkcard"><strong>Tonight</strong><span>5–10 minutes before sleep</span></Link>
      <Link to="/guide" className="card linkcard"><strong>How it works</strong><span>Plan and labels</span></Link>
    </Page>
  )
}
