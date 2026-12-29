import { useRegisterSW } from 'virtual:pwa-register/react'
import { useApp } from './context.tsx'

/** A new version waits for the learner, and never replaces an open question. */
export function UpdatePrompt() {
  const { draft } = useApp()
  const { needRefresh: [ready], updateServiceWorker } = useRegisterSW()
  if (!ready) return null
  const open = !!draft?.active && !draft.active.feedback
  return (
    <div className="banner" role="status">
      A new version is ready. {open ? 'Finish this question first.' : <button onClick={() => void updateServiceWorker(true)}>Update now</button>}
    </div>
  )
}
