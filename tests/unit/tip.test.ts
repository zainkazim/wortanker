import { expect, it } from 'vitest'
import { allItems } from '../../content/expand.ts'
import { evaluate, tipFor } from '../../src/engine/evaluate.ts'
import { buildQuestion, templatesFor } from '../../src/engine/questions.ts'

it('the tip of every question in the word list is a right answer', () => {
  const wrong: string[] = []
  let typed = 0
  for (const e of allItems().map((i) => i.entry())) for (const f of e.requiredFacetIds) for (const t of templatesFor(f)) {
    const q = buildQuestion(e, f, t, 's')
    if (q.choices) { if (!q.choices.some((c) => q.accepted.includes(c) && tipFor(q).includes(c))) wrong.push(`${e.id} ${t}: ${tipFor(q)}`) }
    else { typed++; if (evaluate(q, tipFor(q)).outcome !== 'correct') wrong.push(`${e.id} ${t}: ${tipFor(q)}`) }
  }
  expect(typed).toBeGreaterThan(5000)
  expect(wrong).toEqual([])
})
