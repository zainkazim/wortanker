import type { Entry } from '../engine/types.ts'
import { bandOf } from '../engine/levels.ts'

export const LEVEL_TEXT = {
  A1: { can: 'You are starting out: introduce yourself, shop, ask simple questions.', know: 'little or no German' },
  A2: { can: 'You manage everyday life: travel, appointments, talking about the past.', know: 'the basics' },
  B1: { can: 'You hold a conversation: work, opinions, plans, problems.', know: 'everyday German' },
  B2: { can: 'You argue and explain: economy, society, formal texts.', know: 'enough German to live with it' },
} as const

export function WhyUse() {
  return (
    <ul className="ticks">
      <li><strong>You type the German yourself.</strong> Many apps let you tap the right answer. Here you mostly have to remember it.</li>
      <li><strong>One lucky answer is not enough.</strong> A word is finished only when you get it right on two different days.</li>
      <li><strong>You learn the whole word.</strong> Article, plural and past form come with it, so you can use it in a sentence.</li>
      <li><strong>Old words come back.</strong> The app asks again after 3, 7, 14 and 30 days, before you forget.</li>
    </ul>
  )
}

export function PlanSteps() {
  return (
    <ol className="steps">
      <li><strong>Meet 5 new words.</strong> You see the meaning, the forms and a sentence.</li>
      <li><strong>Answer questions about them.</strong> A wrong answer comes back in the same round.</li>
      <li><strong>Come back the next day.</strong> At least 20 hours later you get the same words with different questions. Right again means finished.</li>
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
