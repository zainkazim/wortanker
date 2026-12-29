/** Prints the word/grammar split and the difficulty spread of each stage. */
import { allItems } from '../content/expand.ts'
import { bandOf, isGrammar } from '../src/engine/levels.ts'

for (const [stage, list] of Map.groupBy(allItems().map((i) => i.entry()), (e) => e.batchId)) {
  const checks = list.flatMap((e) => e.requiredFacetIds)
  const grammar = checks.filter(isGrammar).length
  const words = list.filter((e) => !e.lesson)
  const bands = Map.groupBy(words, (e) => bandOf(e.difficulty.points))
  const mean = words.reduce((n, e) => n + e.difficulty.points, 0) / words.length
  console.log(`Stage ${stage} (${list[0]!.level}): ${words.length} words, ${checks.length} questions, ${Math.round(100 - (grammar / checks.length) * 100)}% words / ${Math.round((grammar / checks.length) * 100)}% grammar. Difficulty mean ${mean.toFixed(1)}; ${['easy', 'medium', 'hard'].map((b) => `${b} ${bands.get(b as 'easy')?.length ?? 0}`).join(', ')}.`)
}
