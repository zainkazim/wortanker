/** Difficulty points, 1 to 10. Every point has a reason that can be checked against the word's forms. */
import type { Level } from '../src/engine/types.ts'
import type { Row } from './batch-01.ts'

const BASE: Record<Level, number> = { A1: 1, A2: 2, B1: 3, B2: 4 }
const FALSE_FRIENDS = new Set(['bekommen', 'Rat', 'Rezept', 'eventuell', 'wer', 'wollen', 'Mappe', 'Chef', 'spenden', 'sparen', 'Kritik', 'sensibel'])
const plain = (s: string) => s.toLowerCase().replace(/ä/g, 'a').replace(/ö/g, 'o').replace(/ü/g, 'u')
const hasUmlaut = (s: string) => /[äöü]/i.test(s)
const isRegular = (form: string, stem: string, prefix = '') => [`${prefix}${stem}t`, `${prefix}${stem}et`].includes(form)

/** Splits "schlägt vor" and "vorschlagen" into the parts that change. */
export function verbShape(r: Row) {
  const f = r.forms
  const bare = r.de.replace(/^sich /, '')
  const er = (f.presentEr ?? '').replace(' sich', '')
  const prefix = er.includes(' ') ? er.split(' ').at(-1)! : ''
  const stem = bare.slice(prefix.length).replace(/e?n$/, '')
  const participle = (f.participle ?? '').slice(prefix.length)
  return {
    changesInPresent: !isRegular(er.split(' ')[0]!, stem),
    irregularParticiple: !!f.participle && !isRegular(participle, stem) && !isRegular(participle, stem, 'ge'),
  }
}

export function difficulty(r: Row, level: Level): { points: number; reasons: string[] } {
  const f = r.forms
  const reasons: string[] = []
  let points = BASE[level]
  const add = (n: number, why: string) => { points += n; reasons.push(why) }
  if (r.pos === 'noun') {
    if (r.rule === 'gender_fact') add(1, 'no rule tells you the article')
    if (r.rule === 'n_noun') add(2, 'the word itself changes with the case')
    if (f.plural && hasUmlaut(f.plural.replace(r.de, '')) && !hasUmlaut(r.de) && plain(f.plural).startsWith(plain(r.de).slice(0, 3))) add(1, 'the plural changes a vowel')
  }
  if (r.pos === 'verb') {
    const s = verbShape(r)
    if (s.changesInPresent) add(1, 'the er form is irregular')
    if (s.irregularParticiple) add(1, 'the participle is irregular')
    if (f.separable) add(1, 'it splits in two')
    if (f.reflexive) add(1, 'it needs sich')
    if (f.auxiliary === 'sein') add(1, 'the past uses sein')
  }
  if (f.comparative && hasUmlaut(f.comparative) && !hasUmlaut(r.de)) add(1, 'the comparative changes a vowel')
  if (f.governs === 'genitive' || f.governs === 'two_way') add(2, f.governs === 'genitive' ? 'it takes the genitive' : 'the case depends on the meaning')
  else if (f.governs) add(1, `it takes the ${f.governs}`)
  if (r.rule === 'verb_last' || r.rule === 'verb_last_any') add(2, 'it moves the verb to the end')
  if (r.rule === 'adverb_first') add(1, 'it changes the word order')
  if (r.de.replace('sich ', '').length >= 12) add(1, 'it is a long word')
  if (FALSE_FRIENDS.has(r.de)) add(1, 'it looks like a different English word')
  return { points: Math.min(points, 10), reasons }
}
