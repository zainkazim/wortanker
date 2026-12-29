import { useEffect } from 'react'
import { useLocation } from 'react-router'
import { POLICY } from '../engine/policy.ts'
import { useApp } from './context.tsx'

const STUDY = /^\/(practice|tonight|word|dictionary)/

/** Counts visible, focused, recent activity on study screens. It never affects the gate. */
export function useStudyTimer() {
  const { app } = useApp()
  const { pathname } = useLocation()
  useEffect(() => {
    if (!STUDY.test(pathname)) return
    let active = performance.now()
    let last = performance.now()
    const touch = () => { active = performance.now() }
    const events = ['pointerdown', 'keydown', 'scroll', 'pointermove'] as const
    events.forEach((e) => window.addEventListener(e, touch, { passive: true }))
    const t = setInterval(() => {
      const now = performance.now()
      const counts = document.visibilityState === 'visible' && document.hasFocus() && now - active < POLICY.idleMs
      if (counts) app.addActive(Math.min(now - last, 2000)) // a sleeping laptop adds nothing
      last = now
    }, 1000)
    return () => { clearInterval(t); events.forEach((e) => window.removeEventListener(e, touch)); void app.saveSession() }
  }, [app, pathname])
}
