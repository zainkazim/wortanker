import { useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { useApp } from '../app/context.tsx'
import { message } from '../app/controller.ts'
import { levelPlan, wordIds } from '../engine/levels.ts'
import type { Level } from '../engine/types.ts'
import { German, Page } from '../ui/components.tsx'
import { HomeScreenCard } from '../ui/HomeScreen.tsx'
import { Balance, LEVEL_TEXT, PlanSteps, WhyUse } from '../ui/plan.tsx'

const TITLES = ['Welcome to Wortanker', 'How you will learn', 'Where do you want to start?']

export function Welcome() {
  const { corpus } = useApp()
  const [step, setStep] = useState(0)
  const words = corpus!.manifest.plannedEntries.toLocaleString('en-GB')
  const back = step > 0 && <button onClick={() => setStep(step - 1)}>Back</button>
  return (
    <Page title={TITLES[step]!} key={step}>
      <p className="muted small">Step {step + 1} of 3</p>
      {step === 0 && <HomeScreenCard />}
      {step === 0 && <p className="small">Already using Wortanker on another device? <Link to="/settings">Restore your backup</Link>.</p>}
      {step === 0 && (
        <section className="card">
          <p>Learn German words so that they stay in your head. The road goes from A1 to B1 with 2,500 words, then on to B2 with {words} in total. A1, A2 and B1 are ready in full, and so are the first 100 words of B2.</p>
          <h2>Why use it</h2>
          <WhyUse />
        </section>
      )}
      {step === 1 && <section className="card"><PlanSteps /><h2>Words and grammar</h2><Balance /></section>}
      {step === 2 ? <><LevelPicker />{back}</> : <div className="row">{back}<button className="primary" onClick={() => setStep(step + 1)}>Next</button></div>}
    </Page>
  )
}

/** Each level shows real words from it, so nobody has to know what "B1" means. */
export function LevelPicker() {
  const { app, corpus, snapshot } = useApp()
  const navigate = useNavigate()
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const m = corpus!.manifest
  const choose = async (level: Level) => {
    setBusy(true)
    try { await app.setLevel(level); navigate('/journey') } catch (e) { setError(`Could not save your level: ${message(e)}`); setBusy(false) }
  }
  return (
    <>
      <p>Read the sample words. If you know most of them, look at the next level. You can change level at any time and keep your results.</p>
      <p role="alert">{error}</p>
      <ul className="plain">
        {m.levels.map((l) => {
          const batch = m.batches.find((b) => b.id === l.first)
          if (!batch) return null
          const ids = wordIds(corpus!, batch)
          const sample = [0.05, 0.25, 0.45, 0.65, 0.85].map((x) => corpus!.entries.get(ids[Math.floor(x * ids.length)]!)!).filter((e, i, a) => a.indexOf(e) === i)
          const before = (l.first - 1) * 100
          return (
            <li key={l.level} className="card">
              <h2><span className={`badge ${l.level}`}>{l.level}</span> {l.name}</h2>
              <p>{LEVEL_TEXT[l.level].can}</p>
              <p><German className="sample">{sample.map((e) => e.headword).join(' · ')}</German></p>
              <p className="muted small">Words {(before + 1).toLocaleString('en-GB')} to {(levelPlan(m, l.level).last * 100).toLocaleString('en-GB')}. Good if you know {LEVEL_TEXT[l.level].know}.</p>
              <button className="primary" disabled={busy || snapshot!.user.level === l.level} onClick={() => void choose(l.level)}>{snapshot!.user.level === l.level ? `You are on ${l.level}` : `Start at ${l.level}`}</button>
            </li>
          )
        })}
      </ul>
    </>
  )
}
