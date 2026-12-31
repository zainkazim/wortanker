import { Link } from 'react-router'
import { useApp } from '../app/context.tsx'
import { Page } from '../ui/components.tsx'
import { STATUS } from '../ui/labels.ts'
import { PlanSteps, WhyUse } from '../ui/plan.tsx'

const MEANING = [
  ['learning', 'You have seen this word, but not yet written it right.'],
  ['awaiting_delay', 'You were right once. The app asks once more the next day.'],
  ['certified', 'You were right on two different days.'],
  ['review_due', 'You finished this word. One short question checks that you still know it.'],
  ['needs_practice', 'Your last answer was wrong. It comes back in your next round.'],
] as const

export function Guide() {
  const { corpus } = useApp()
  return (
    <Page title="How it works">
      <section className="card"><h2>Your plan</h2><PlanSteps /></section>
      <section className="card"><h2>Why use it</h2><WhyUse /></section>
      <section className="card"><h2>Where is the grammar?</h2><p>Inside the words. You learn a noun with its article, and every card shows the forms. The reviews ask for one form at a time. Each stage also has 5 short lessons.</p></section>
      <section className="card">
        <h2>Levels</h2>
        <div className="scroll" tabIndex={0} role="region" aria-label="Levels">
          <table className="heat">
            <thead><tr><th scope="col">Level</th><th scope="col">Stages</th><th scope="col">Words</th><th scope="col">Total so far</th></tr></thead>
            <tbody>{corpus!.manifest.levels.map((l) => <tr key={l.level}><th scope="row">{l.level} {l.name}</th><td>{l.last - l.first + 1}</td><td>{((l.last - l.first + 1) * 100).toLocaleString('en-GB')}</td><td>{(l.last * 100).toLocaleString('en-GB')}</td></tr>)}</tbody>
          </table>
        </div>
        <p>One stage is 100 words and 5 grammar lessons. A1, A2 and B1 are ready in full. B2 has its first stage; the others are planned.</p>
      </section>
      <section className="card">
        <h2>Difficulty points</h2>
        <p>Every word has 1 to 10 points. It starts with the level (A1 is 1, B2 is 4) and gets a point for each thing that makes it harder, such as an irregular past form, a verb that splits in two, or an article no rule can tell you. Words that change the sentence, or need the genitive, get 2.</p>
        <p>Each stage goes from easy to hard. Open any word to see its points and the reasons.</p>
      </section>
      <section className="card">
        <h2>What the labels mean</h2>
        <dl className="facts">{MEANING.map(([k, text]) => <div key={k}><dt>{STATUS[k].icon} {STATUS[k].label}</dt><dd>{text}</dd></div>)}</dl>
      </section>
      {corpus!.manifest.status === 'draft' && <section className="card"><h2>Draft word list</h2><p>The word forms are compared with German Wiktionary, but no German teacher has checked them. Found a mistake? Open the word and tap “Report a mistake”.</p></section>}
      <p><Link to="/journey">Go to your roadmap</Link></p>
    </Page>
  )
}
