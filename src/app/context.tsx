import { createContext, useContext, useEffect, useState, useSyncExternalStore } from 'react'
import type { AppState, Controller } from './controller.ts'

export const ControllerContext = createContext<Controller | null>(null)
export function useApp(): AppState & { app: Controller } {
  const app = useContext(ControllerContext)!
  return { ...useSyncExternalStore(app.subscribe, app.getState), app }
}
/** Re-renders as time passes, so waiting checks open without a reload. */
export function useNow(everyMs = 30_000): number {
  const { app } = useApp()
  const [now, setNow] = useState(app.now)
  useEffect(() => {
    const t = setInterval(() => setNow(app.now()), everyMs)
    return () => clearInterval(t)
  }, [app, everyMs])
  return Math.max(now, app.now())
}
