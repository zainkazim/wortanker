import { useEffect } from 'react'
import { useLocation } from 'react-router'
import { useRegisterSW } from 'virtual:pwa-register/react'

/** Looks for a new version each time the app comes to the front. */
function watch(registration: ServiceWorkerRegistration | undefined) {
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') void registration?.update().catch(() => { /* offline: next time */ })
  })
}

/** A new version installs itself, but never during a round. Progress and an open round stay. */
export function UpdatePrompt() {
  const practising = useLocation().pathname.startsWith('/practice')
  const { needRefresh: [ready], updateServiceWorker } = useRegisterSW({ onRegisteredSW: (_url, r) => watch(r) })
  useEffect(() => { if (ready && !practising) void updateServiceWorker(true) }, [ready, practising, updateServiceWorker])
  return ready ? <div className="banner" role="status">{practising ? 'A new version is ready. It installs after this round.' : 'Updating…'}</div> : null
}
