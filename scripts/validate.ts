import { readFileSync } from 'node:fs'
import { Ajv2020 } from 'ajv/dist/2020.js'
import addFormats from 'ajv-formats'
import { CONTENT } from '../content/config.ts'
import { evaluate } from '../src/engine/evaluate.ts'
import { cleanEnglish } from '../src/engine/normalise.ts'
import { buildQuestion, templatesFor } from '../src/engine/questions.ts'
import type { Entry } from '../src/engine/types.ts'

const ajv = new Ajv2020({ allErrors: true, strict: false })
addFormats.default(ajv)
const check = ajv.compile(JSON.parse(readFileSync(new URL('../content/entry.schema.json', import.meta.url), 'utf8')))

/** Returns every problem found. An empty list means the content may be built (or released). */
export function validateEntries(entries: Entry[], release = false): string[] {
  const out: string[] = []
  const ids = new Set<string>()
  const words = new Set<string>()
  entries.forEach((e, i) => {
    const bad = (m: string) => out.push(`${e.id}: ${m}`)
    if (!check(e)) for (const err of check.errors ?? []) bad(`schema ${err.instancePath} ${err.message}`)
    if (ids.has(e.id)) bad('duplicate ID')
    ids.add(e.id)
    const key = `${e.headword}|${e.partOfSpeech}`
    if (words.has(key)) bad('duplicate word and type')
    words.add(key)
    if (e.order !== i + 1) bad(`order ${e.order}, expected ${i + 1}`)
    if (e.batchId !== Math.ceil(e.order / CONTENT.batchSize)) bad('wrong batch for its order')

    const f = e.forms
    const req = new Set(e.requiredFacetIds)
    if (!req.has('headword') || !req.has('meaning')) bad('headword and meaning are always required')
    if (e.partOfSpeech === 'noun') {
      if (!f.pluralApplicability) bad('plural applicability missing')
      if (f.pluralApplicability === 'ordinary' ? !f.plural : !!f.plural) bad('plural does not match its applicability')
      if ((f.pluralApplicability === 'ordinary') !== req.has('plural')) bad('plural check does not match applicability')
      if ((f.pluralApplicability !== 'plural_only') !== req.has('article') || !!f.article !== req.has('article')) bad('article check does not match applicability')
    }
    if (e.partOfSpeech === 'verb') {
      const pairs = { presentDu: 'present_du', presentEr: 'present_er', participle: 'participle', auxiliary: 'auxiliary' } as const
      for (const [form, facet] of Object.entries(pairs)) {
        if (!!f[form as keyof typeof pairs] !== req.has(facet)) bad(`${facet} check does not match its form`)
      }
    }
    if (['adverb', 'preposition', 'conjunction', 'pronoun', 'other'].includes(e.partOfSpeech) && !req.has('usage')) bad('usage check missing')

    // Every required check needs two prompts whose own answers pass, and distractors that do not.
    for (const facet of e.requiredFacetIds) {
      for (const t of templatesFor(facet)) {
        try {
          const q = buildQuestion(e, facet, t)
          for (const a of q.accepted) if (evaluate(q, a).outcome !== 'correct') bad(`${t}: accepted answer "${a}" is marked wrong`)
          if (q.choices && new Set(q.choices).size !== q.choices.length) bad(`${t}: repeated choices`)
        } catch (err) { bad(`${t}: ${(err as Error).message}`) }
      }
    }
    const right = new Set(e.assessment.acceptedEn.map(cleanEnglish))
    for (const d of e.assessment.distractorsEn) if (right.has(cleanEnglish(d))) bad(`distractor "${d}" is also a correct meaning`)

    if (release) {
      if (e.review.status !== 'approved' || !e.review.reviewer || !e.review.reviewedAt) bad('not approved by a reviewer')
      if (!e.sources.some((s) => s.role === 'fact_verification')) bad('no verified fact source')
      if (e.sources.some((s) => s.permissionStatus === 'pending')) bad('source permission pending')
    }
  })
  if (release && CONTENT.status !== 'published') out.push('content/config.ts: status is not "published"')
  if (release && entries.length % CONTENT.batchSize !== 0) out.push(`last batch is incomplete: ${entries.length} entries`)
  return out
}
