import { useEffect, useId, useRef, useState, type ReactNode } from 'react'
import { Link } from 'react-router'
import { useApp } from '../app/context.tsx'
import { useSpeech } from '../app/speech.ts'
import type { Entry, FacetDisplay, FacetId } from '../engine/types.ts'
import type { WordDisplay } from '../engine/progress.ts'
import { STATUS } from './labels.ts'

/** Line drawings, so no icon font or picture has to load. The text next to it says what it is. */
export const Icon = ({ d }: { d: string }) => <svg className="icon" viewBox="0 0 24 24" aria-hidden="true"><path d={d} /></svg>
export const STAR = 'M12 3.5l2.6 5.4 5.9.8-4.3 4.1 1 5.9-5.2-2.8-5.2 2.8 1-5.9L3.5 9.7l5.9-.8z'
export const SOUND = 'M4 9.5v5h3.5L12 18.5v-13L7.5 9.5zM15.5 9a4 4 0 0 1 0 6M18 6.5a8 8 0 0 1 0 11'

/** Page heading. Takes focus on navigation so screen readers announce the new page. */
export function Page({ title, children, quiet = false }: { title: string; children: ReactNode; /** Only for screen readers. */ quiet?: boolean }) {
  const h = useRef<HTMLHeadingElement>(null)
  useEffect(() => {
    document.title = `${title} · Wortanker`
    // Leave focus alone if the page already put it on its own field or button.
    if (!h.current?.closest('main')?.contains(document.activeElement)) h.current?.focus({ preventScroll: true })
  }, [title])
  return <><h1 ref={h} tabIndex={-1} className={quiet ? 'hidden' : undefined}>{title}</h1>{children}</>
}
export function Status({ value }: { value: FacetDisplay | WordDisplay }) {
  const s = STATUS[value]
  return <span className={`status status-${value}`}><span aria-hidden="true">{s.icon}</span> {s.label}</span>
}
export const German = ({ children, className }: { children: ReactNode; className?: string }) => <span lang="de" className={className}>{children}</span>

export function Speak({ text, label, quiet = false, small = false }: { text: string; label: string; /** Say nothing when no voice exists. */ quiet?: boolean; /** Only the sign. */ small?: boolean }) {
  const { snapshot } = useApp()
  const { available, speak } = useSpeech()
  if (!snapshot?.user.settings.sound) return null
  if (!available) return quiet ? null : <span className="muted small voice">No German voice on this device.</span>
  return <button type="button" className={small ? 'listen small-round' : 'listen'} aria-label={small ? label : undefined} onClick={() => speak(text)}><Icon d={SOUND} />{!small && label}</button>
}

/** Puts a word on the learner's own list. Lessons are not words. */
export function ToughButton({ entry, small = false }: { entry: Entry; /** Only the star. */ small?: boolean }) {
  const { app, snapshot } = useApp()
  if (entry.lesson) return null
  return <button type="button" className={small ? 'tough small-round' : 'tough'} aria-label={small ? 'Tough word' : undefined} aria-pressed={snapshot!.user.tough?.includes(entry.id) ?? false} onClick={() => void app.toggleTough(entry.id)}><Icon d={STAR} />{!small && 'Tough word'}</button>
}

/** Native dialog: traps focus and gives it back on close. */
export function Dialog({ title, open, onClose, children }: { title: string; open: boolean; onClose: () => void; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null)
  const id = useId()
  useEffect(() => {
    const d = ref.current!
    if (open && !d.open) d.showModal()
    if (!open && d.open) d.close()
  }, [open])
  return (
    // The close event arrives late. If the dialog is open again by then, it belongs to the previous time.
    <dialog ref={ref} aria-labelledby={id} onClose={() => { if (!ref.current?.open) onClose() }}>
      {open && <><h2 id={id}>{title}</h2>{children}</>}
    </dialog>
  )
}

export function Sources({ entry }: { entry: Entry }) {
  return (
    <ul className="plain">
      {entry.sources.map((s) => (
        <li key={s.id}>
          {s.url.startsWith('https://example.invalid') ? s.title : <a href={s.url}>{s.title}</a>}
          <br /><span className="muted small">{s.locator}</span>
        </li>
      ))}
    </ul>
  )
}
export function Explanation({ entry }: { entry: Entry }) {
  const e = entry.explanation
  return (
    <dl className="facts">
      <dt>Explanation</dt><dd>{e.summaryEn}</dd>
      <dt>Applies to</dt><dd>{e.scope}</dd>
      <dt>Exceptions</dt><dd>{e.exceptions}</dd>
    </dl>
  )
}

export function ReportProblem({ entryId, facetId = null, templateId = null }: { entryId: string; facetId?: FacetId | null; templateId?: string | null }) {
  const { app } = useApp()
  const [open, setOpen] = useState(false)
  const [text, setText] = useState('')
  const [note, setNote] = useState('')
  const [saved, setSaved] = useState(false)
  const id = useId()
  const send = async () => {
    try { await app.report(entryId, facetId, templateId, text.trim()); setNote('Report saved.'); setSaved(true); setText(''); setOpen(false) }
    catch { setNote('The report could not be saved. Try again when you are online.') }
  }
  return (
    <>
      <button type="button" className="quiet" onClick={() => setOpen(true)}>Report a mistake</button>
      <span role="status" className="muted small">{note}</span>{saved && <> <Link to="/reports">See your reports</Link></>}
      <Dialog title="Report a mistake" open={open} onClose={() => setOpen(false)}>
        <form onSubmit={(e) => { e.preventDefault(); void send() }}>
          <label htmlFor={id}>What is wrong?</label>
          <textarea id={id} value={text} maxLength={500} rows={4} onChange={(e) => setText(e.target.value)} required />
          <div className="row"><button type="submit" className="primary">Save report</button><button type="button" onClick={() => setOpen(false)}>Cancel</button></div>
        </form>
      </Dialog>
    </>
  )
}

export function Meter({ value, max, label }: { value: number; max: number; label: string }) {
  return (
    <div className="meter">
      <div className="meter-label">{label}</div>
      <div className="meter-track" aria-hidden="true"><div style={{ width: `${max ? Math.min(100, (value / max) * 100) : 0}%` }} /></div>
    </div>
  )
}
