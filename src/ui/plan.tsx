import type { Entry } from '../engine/types.ts'
import { bandOf } from '../engine/levels.ts'

export const LEVEL_TEXT = {
  A1: { can: 'Introduce yourself, shop, ask simple questions.', know: 'little or no German' },
  A2: { can: 'Travel, appointments, talking about the past.', know: 'the basics' },
  B1: { can: 'Work, opinions, plans, problems.', know: 'everyday German' },
  B2: { can: 'Economy, society, formal texts.', know: 'enough German to live with it' },
} as const

export function WhyUse() {
  return (
    <ul className="ticks">
      <li><strong>You type the German yourself.</strong> No guessing from a list.</li>
      <li><strong>Right on two different days.</strong> Only then is a word finished.</li>
      <li><strong>Old words come back.</strong> After 3, 7, 14 and 30 days.</li>
    </ul>
  )
}

export function PlanSteps() {
  return (
    <ol className="steps">
      <li><strong>Meet 5 new words.</strong> You see the meaning and a sentence, then a few short questions.</li>
      <li><strong>Answer questions about them.</strong> Stuck? The tip shows the answer. Wrong answers come back.</li>
      <li><strong>Come back the next day.</strong> At least 20 hours later you get the same words with different questions. Right again means finished.</li>
      <li><strong>Then learn its forms.</strong> Plurals and verb forms start when you know the word, one form a day.</li>
      <li><strong>Learn the grammar on the way.</strong> Five short lessons are part of every 100 words.</li>
      <li><strong>Open the next stage.</strong> It opens when all 100 words and 5 lessons are finished.</li>
    </ol>
  )
}

/** The share of questions in every stage; a test keeps the content near it. */
export function Balance() {
  return (
    <div className="balance">
      <div aria-hidden="true"><span style={{ flex: 60 }}>60%</span><span style={{ flex: 40 }}>40%</span></div>
      <p className="small">About 60% of the questions are about words (German, meaning, use in a sentence). About 40% are grammar (articles, plurals, verb forms and the lessons).</p>
    </div>
  )
}

const BAND = { easy: 'Easy', medium: 'Medium', hard: 'Hard' } as const
export function Difficulty({ entry, why = false }: { entry: Entry; why?: boolean }) {
  const { points, reasons } = entry.difficulty
  return (
    <span className="difficulty">
      <span className={`pill ${bandOf(points)}`}>{BAND[bandOf(points)]} · {points}/10</span>
      {why && <span className="muted small"> {reasons.length ? `Level ${entry.level}, and ${reasons.join(', ')}.` : `Level ${entry.level}, with no special difficulty.`}</span>}
    </span>
  )
}
