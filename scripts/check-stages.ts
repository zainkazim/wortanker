/** Quick look at the stage files: counts, repeated words and English prompts that fit two words. */
import { LEVELS } from '../src/engine/levels.ts'
import { adjectives, nouns, others, verbs, type Row } from '../content/batch-01.ts'
import { readLessons, readStage } from '../content/stage-files.ts'
import { FIRST_ROWS } from '../content/stage-rows.ts'

const seen = new Map<string, string>()
const clues = new Map<string, string>()
const note = (r: Row, where: string) => {
  const key = `${r.pos}:${r.de}`
  if (seen.has(key)) console.log(`REPEAT ${r.de} in ${where}, already in ${seen.get(key)}`)
  else seen.set(key, where)
  const clue = `${r.pos}:${r.clue}`
  if (clues.has(clue)) console.log(`PROMPT "${r.clue}" fits ${r.de} (${where}) and ${clues.get(clue)}`)
  else clues.set(clue, `${r.de} (${where})`)
}
for (const r of [...nouns, ...verbs, ...adjectives, ...others]) note(r, 'stage 1')
for (const [level, rows] of Object.entries(FIRST_ROWS)) for (const r of rows!) note(r, `first of ${level}`)
for (const { level, first, last } of LEVELS) for (let s = first + 1; s <= last; s++) {
  try {
    const stage = readStage(s)
    if (!stage) continue
    const lessons = readLessons(s, level)
    stage.rows.forEach((r) => note(r, `stage ${s}`))
    const n = (p: string) => stage.rows.filter((r) => r.pos === p).length
    console.log(`${s} ${level} ${stage.title}: ${stage.rows.length} words (${n('noun')} nouns, ${n('verb')} verbs, ${n('adjective')} adjectives), ${lessons.length} lessons`)
  } catch (e) { console.log(`BROKEN ${(e as Error).message}`) }
}
