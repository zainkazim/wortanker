import { useEffect } from 'react'
import { BrowserRouter, Link, Navigate, NavLink, Outlet, Route, Routes, useLocation } from 'react-router'
import { Dictionary } from '../screens/Dictionary.tsx'
import { Guide } from '../screens/Guide.tsx'
import { Journey } from '../screens/Journey.tsx'
import { Login } from '../screens/Login.tsx'
import { Practice } from '../screens/Practice.tsx'
import { Progress } from '../screens/Progress.tsx'
import { Reports } from '../screens/Reports.tsx'
import { References } from '../screens/References.tsx'
import { DeleteButton, Settings } from '../screens/Settings.tsx'
import { Today } from '../screens/Today.tsx'
import { Tonight } from '../screens/Tonight.tsx'
import { Welcome } from '../screens/Welcome.tsx'
import { Word } from '../screens/Word.tsx'
import { formatDateTime, plural } from '../ui/labels.ts'
import { useApp } from './context.tsx'
import { UpdatePrompt } from './UpdatePrompt.tsx'
import { useStudyTimer } from './useStudyTimer.ts'

function SyncLine() {
  const { app, pending, sync, lastSyncAt } = useApp()
  if (app.backend.kind === 'local' && pending.length === 0) return <span className="muted small">Saved on this device</span>
  if (pending.length === 0 && sync !== 'waiting') return <span className="muted small">Synced</span>
  return (
    <span className="small">
      {pending.length ? `${plural(pending.length, 'answer')} saved on this device. They count once they are synced.` : 'Offline.'}
      {lastSyncAt && ` Last sync ${formatDateTime(lastSyncAt)}.`} <button className="quiet" onClick={() => void app.syncNow()}>Retry</button>
    </span>
  )
}

/** Tab bar signs. The word below each one says what it is. */
const TABS = [
  ['/journey', 'Roadmap', 'M9 4 3 6v14l6-2 6 2 6-2V4l-6 2-6-2zM9 4v14M15 6v14'],
  ['/today', 'Today', 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 7v5l3 3'],
  ['/dictionary', 'Dictionary', 'M12 6c-3-2-6-2-9-1v14c3-1 6-1 9 1 3-2 6-2 9-1V5c-3-1-6-1-9 1zM12 6v14'],
  ['/progress', 'Progress', 'M5 20v-7M12 20V4M19 20v-11'],
] as const

function Shell() {
  const { app, corpus, snapshot, saveFailed } = useApp()
  useStudyTimer()
  // Study needs a starting level; reading and settings do not.
  const { pathname } = useLocation()
  const choosing = !snapshot!.user.level && /^\/(today|journey|practice|progress|tonight)/.test(pathname)
  useEffect(() => {
    const visible = () => { if (document.visibilityState === 'visible') void app.storageWorks().then((ok) => (ok ? app.onVisible() : location.reload())); else void app.saveSession() }
    const online = () => void app.syncNow()
    const retry = setInterval(() => { if (app.state.sync === 'waiting') void app.syncNow() }, 30_000)
    document.addEventListener('visibilitychange', visible)
    window.addEventListener('online', online)
    return () => { clearInterval(retry); document.removeEventListener('visibilitychange', visible); window.removeEventListener('online', online) }
  }, [app])
  return (
    <div className={snapshot!.user.settings.reduceMotion ? 'app still' : 'app'}>
      <a href="#main" className="skip">Skip to content</a>
      <header>
        <Link to="/journey" className="brand"><img src={`${import.meta.env.BASE_URL}logo.svg`} alt="" width="28" height="28" /> Wortanker</Link>
        <SyncLine />
        <Link to="/settings">Settings</Link>
      </header>
      {/* Not while practising: there the question needs the space, and has its own button for mistakes. */}
      {corpus!.manifest.status === 'draft' && /^\/(journey|dictionary|word)/.test(pathname) && <p className="draft">Draft word list, not checked by a German teacher. Found a mistake? Tap “Report a mistake” on that word.</p>}
      <UpdatePrompt />
      {saveFailed && <div className="notice" role="alert"><p><strong>Your last step was not saved.</strong> The answers before it are safe. If this keeps happening, free some space on your phone.</p><button onClick={() => location.reload()}>Open again</button></div>}
      <main id="main">{choosing ? <Welcome /> : <Outlet />}</main>
      <nav aria-label="Main">
        {TABS.map(([to, label, d]) => <NavLink key={to} to={to}><svg viewBox="0 0 24 24" aria-hidden="true"><path d={d} /></svg>{label}</NavLink>)}
      </nav>
    </div>
  )
}

export function App() {
  const { phase, error, app } = useApp()
  if (phase === 'loading') return <main className="login"><p role="status">Loading…</p></main>
  if (phase === 'signed_out') return <BrowserRouter basename={import.meta.env.BASE_URL}><Login /></BrowserRouter>
  if (phase === 'deletion_pending') return <main className="login"><h1>Deletion not finished</h1><p>An earlier deletion was interrupted. Some of your data is still stored.</p><DeleteButton label="Finish deleting" /></main>
  if (phase === 'failed') return <main className="login"><h1>Could not start</h1><p role="alert">{error}</p><p>Your saved answers are still on this device. The first start on a device needs a connection.</p><button className="primary" onClick={() => void app.start()}>Try again</button></main>
  return (
    <BrowserRouter basename={import.meta.env.BASE_URL}>
      <Routes>
        <Route element={<Shell />}>
          <Route path="/today" element={<Today />} />
          <Route path="/dictionary" element={<Dictionary />} />
          <Route path="/word/:id" element={<Word />} />
          <Route path="/practice/:sessionId" element={<Practice />} />
          <Route path="/journey" element={<Journey />} />
          <Route path="/progress" element={<Progress />} />
          <Route path="/tonight" element={<Tonight />} />
          <Route path="/settings" element={<Settings />} />
          <Route path="/guide" element={<Guide />} />
          <Route path="/reports" element={<Reports />} />
          <Route path="/references" element={<References />} />
          <Route path="*" element={<Navigate to="/journey" replace />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}
