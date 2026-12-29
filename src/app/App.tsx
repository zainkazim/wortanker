import { useEffect } from 'react'
import { BrowserRouter, Link, Navigate, NavLink, Outlet, Route, Routes, useLocation } from 'react-router'
import { Dictionary } from '../screens/Dictionary.tsx'
import { Guide } from '../screens/Guide.tsx'
import { Journey } from '../screens/Journey.tsx'
import { Login } from '../screens/Login.tsx'
import { Practice } from '../screens/Practice.tsx'
import { Progress } from '../screens/Progress.tsx'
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

function Shell() {
  const { app, corpus, snapshot } = useApp()
  useStudyTimer()
  // Study needs a starting level; reading and settings do not.
  const choosing = !snapshot!.user.level && /^\/(today|journey|practice|progress|tonight)/.test(useLocation().pathname)
  useEffect(() => {
    const visible = () => { if (document.visibilityState === 'visible') void app.onVisible(); else void app.saveSession() }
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
      {corpus!.manifest.status === 'draft' && <p className="draft">Draft word list: not yet checked by a German-language reviewer.</p>}
      <UpdatePrompt />
      <main id="main">{choosing ? <Welcome /> : <Outlet />}</main>
      <nav aria-label="Main">
        <NavLink to="/journey">Roadmap</NavLink><NavLink to="/today">Today</NavLink><NavLink to="/dictionary">Dictionary</NavLink><NavLink to="/progress">Progress</NavLink>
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
          <Route path="/references" element={<References />} />
          <Route path="*" element={<Navigate to="/journey" replace />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}
