import { clean, cleanEnglish, lower, transliterate } from './normalise.ts'
import type { Question } from './questions.ts'
import type { Outcome } from './types.ts'

export type Note = 'capitalisation' | 'umlaut' | 'wrong_article_ignored' | 'wrong_article' | 'incomplete' | 'empty'
export interface Evaluation { outcome: Outcome; note: Note | null; normalised: string }

const ARTICLE = /^(der|die|das) (?=\S)/i

/** Exact matching against curated answers. Typos are never accepted as correct. */
export function evaluate(q: Question, response: string): Evaluation {
  const given = clean(response)
  const result = (outcome: Outcome, note: Note | null = null): Evaluation => ({ outcome, note, normalised: given.slice(0, 200) })
  if (!given) return result('wrong', 'empty')

  if (q.match === 'choice') return result(q.accepted.includes(response) ? 'correct' : 'wrong')

  if (q.match === 'english') {
    return result(q.accepted.some((a) => cleanEnglish(a) === cleanEnglish(given)) ? 'correct' : 'wrong')
  }

  const accepted = q.accepted.map(clean)
  if (accepted.includes(given)) return result('correct')
  const same = (a: string, b: string) => transliterate(lower(clean(a))) === transliterate(lower(b))
  if (q.almost?.some((a) => same(a, given))) return result('near_miss', 'incomplete')

  if (q.match === 'german_headword') {
    // Word recall tolerates case, and an article nobody asked for. Neither is claimed as evidence.
    const bare = q.almost ? given : given.replace(ARTICLE, '')
    if (q.almost && ARTICLE.test(given) && q.almost.some((a) => same(a, given.replace(ARTICLE, ''))) && !accepted.some((a) => same(a, given))) return result('wrong', 'wrong_article')
    if (accepted.includes(bare)) return result('correct', bare === given ? null : 'wrong_article_ignored')
    if (accepted.some((a) => lower(a) === lower(bare))) return result('correct', 'capitalisation')
    if (accepted.some((a) => transliterate(lower(a)) === transliterate(lower(bare)))) return result('near_miss', 'umlaut')
    return result('wrong')
  }

  if (accepted.some((a) => lower(a) === lower(given))) return result('near_miss', 'capitalisation')
  if (accepted.some((a) => transliterate(lower(a)) === transliterate(lower(given)))) return result('near_miss', 'umlaut')
  return result('wrong')
}

/** The answer as the learner should enter it. A shown meaning can be longer than what has to be typed. */
export const tipFor = (q: Question): string => q.choices || evaluate(q, q.answer).outcome === 'correct' ? q.answer : q.accepted[0]!
