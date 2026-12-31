import { useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { useApp } from '../app/context.tsx'
import { message } from '../app/controller.ts'
import { needsHomeScreen } from '../app/phone.ts'
import { wordIds } from '../engine/levels.ts'
import type { Level } from '../engine/types.ts'
import { German, Page } from '../ui/components.tsx'
import { HomeScreenSteps } from '../ui/HomeScreen.tsx'
import { LEVEL_TEXT, WhyUse } from '../ui/plan.tsx'

const Logo = () => <img className="biglogo" src={`${import.meta.env.BASE_URL}logo.svg`} alt="" width="96" height="96" />

/** On an iPhone: the icon first. Then the idea on one screen, then the level. */
export function Welcome() {
  const [step, setStep] = useState(needsHomeScreen() ? 0 : 1)
  if (step === 0) return (
    <Page title="Put Wortanker on your iPhone" key={0}>
      <HomeScreenSteps />
      <button className="quiet big" onClick={() => setStep(1)}>Continue in the browser</button>
    </Page>
  )
  if (step === 1) return (
    <div className="hello">
      <Logo />
      <Page title="Welcome to Wortanker" key={1}>
        <p className="lead">German words that stay.</p>
        <h2 className="hidden">Why use it</h2>
        <WhyUse />
        <button className="primary big" onClick={() => setStep(2)}>Next</button>
        <Link to="/settings" className="textlink">Restore your backup</Link>
      </Page>
    </div>
  )
  return (
    <Page title="Where do you want to start?" key={2}>
      <LevelPicker />
      <button className="quiet big" onClick={() => setStep(1)}>Back</button>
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
      <p>Do you know most of these words? Then try the next level. You can change it at any time.</p>
      <p role="alert">{error}</p>
      <ul className="plain">
        {m.levels.map((l) => {
          const batch = m.batches.find((b) => b.id === l.first)
          if (!batch) return null
          const ids = wordIds(corpus!, batch)
          const sample = [0.05, 0.35, 0.65].map((x) => corpus!.entries.get(ids[Math.floor(x * ids.length)]!)!).filter((e, i, a) => a.indexOf(e) === i)
          return (
            <li key={l.level} className="card">
              <h2><span className="badge">{l.level}</span> {l.name}</h2>
              <p className="muted">{LEVEL_TEXT[l.level].can}</p>
              <p><German className="sample">{sample.map((e) => e.headword).join(' · ')}</German></p>
              <button className="primary big" disabled={busy || snapshot!.user.level === l.level} onClick={() => void choose(l.level)}>{snapshot!.user.level === l.level ? `You are on ${l.level}` : `Start at ${l.level}`}</button>
            </li>
          )
        })}
      </ul>
    </>
  )
}
