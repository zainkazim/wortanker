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
      <li><strong>10 new words a day.</strong> A few minutes. A stage of 100 words takes about 10 days.</li>
      <li><strong>You write them yourself.</strong> Right on two days, and the word is finished.</li>
      <li><strong>One short question later.</strong> Old words come back rarely, and never hold you up.</li>
    </ul>
  )
}

export function PlanSteps() {
  return (
    <ol className="steps">
      <li><strong>See 5 new words.</strong> Meaning, article, forms and a sentence, all on one card.</li>
      <li><strong>Pick the meaning, then write the word.</strong> Nouns with der, die or das. Stuck? The tip shows the answer.</li>
      <li><strong>Write it once more the next day.</strong> Right again means finished.</li>
      <li><strong>Later, one question at a time.</strong> After about 4, 14, 45 and 120 days. It takes turns: a form such as the plural or the Perfekt, then the word again.</li>
      <li><strong>Move on.</strong> The next stage opens when you have seen all the words and lessons here and finished 80% of them. The rest keeps coming back.</li>
    </ol>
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
