import { describe, expect, it } from 'vitest'
import { nouns, verbs } from '../../content/batch-01.ts'
import { expand, orderedRows, rowHash } from '../../content/expand.ts'
import { parseCsv, toCsv } from '../../scripts/csv.ts'
import { compare, parseTables } from '../../scripts/factcheck.ts'
import { validateEntries } from '../../scripts/validate.ts'
import type { Entry } from '../../src/engine/types.ts'

const all = () => orderedRows().map((r, i) => expand(r, i + 1))
const byWord = (w: string) => all().find((e) => e.headword === w)!
/** Breaks one entry and returns the problems. */
const broken = (word: string, change: (e: Entry) => void) => {
  const list = structuredClone(all())
  change(list.find((e) => e.headword === word)!)
  return validateEntries(list).join('\n')
}

describe('pilot list', () => {
  it('has exactly 100 valid, unique, ordered words', () => {
    expect(all()).toHaveLength(100)
    expect(new Set(all().map((e) => e.id)).size).toBe(100)
    expect(validateEntries(all())).toEqual([])
  })
  it('claims no review and fails the release check', () => {
    expect(all().every((e) => e.review.status === 'pending' && e.publicationStatus === 'draft')).toBe(true)
    expect(validateEntries(all(), true).filter((p) => p.includes('not approved'))).toHaveLength(100)
  })
  it('AC12: checks follow what applies to each word', () => {
    expect(byWord('Eltern').requiredFacetIds).toEqual(['headword', 'meaning'])
    expect(byWord('Geld').requiredFacetIds).toEqual(['headword', 'meaning', 'article'])
    expect(byWord('können').requiredFacetIds).toEqual(['headword', 'meaning', 'present_du', 'present_er', 'preteritum'])
    expect(byWord('aufstehen').forms).toMatchObject({ separable: true, presentDu: 'stehst auf', participle: 'aufgestanden' })
    expect(byWord('verheiratet').requiredFacetIds).toEqual(['headword', 'meaning'])
    // Impersonal and reflexive verbs are not in batch 1, but the model must carry them.
    const rain = { ...verbs[0]!, de: 'regnen', forms: { presentEr: 'regnet', presentDu: null, participle: 'geregnet', auxiliary: 'haben' as const } }
    expect(expand(rain, 1).forms.presentDu).toBeNull()
    expect(expand({ ...verbs[0]!, de: 'sich freuen', forms: { ...verbs[0]!.forms, reflexive: true } }, 1).id).toBe('de-sich-freuen-verb')
  })
})

describe('validator rejects bad content', () => {
  it.each<[string, string, (e: Entry) => void, string]>([
    ['missing plural', 'Tür', (e) => { e.forms.plural = null }, 'plural does not match'],
    ['invented plural', 'Geld', (e) => { e.forms.plural = 'Gelder' }, 'plural does not match'],
    ['article on plural-only', 'Leute', (e) => { e.forms.article = 'die' }, 'article check'],
    ['dropped auxiliary check', 'gehen', (e) => { e.requiredFacetIds = e.requiredFacetIds.filter((f) => f !== 'auxiliary') }, 'auxiliary check'],
    ['distractor is right', 'Haus', (e) => { e.assessment.distractorsEn[0] = 'the building' }, 'also a correct meaning'],
    ['one usage prompt', 'mit', (e) => { e.assessment.usage!.pop() }, 'usage'],
    ['no gap', 'Buch', (e) => { e.assessment.cloze.de = 'Ich lese.' }, 'schema'],
    ['duplicate word', 'Buch', (e) => { e.headword = 'Haus' }, 'duplicate word'],
    ['wrong order', 'Buch', (e) => { e.order = 99 }, 'order'],
    ['unknown field', 'Buch', (e) => { (e as unknown as Record<string, unknown>).x = 1 }, 'schema'],
  ])('%s', (_, word, change, message) => expect(broken(word, change)).toContain(message))
})

describe('review workflow', () => {
  const row = nouns[0]!
  const fact = { hash: rowHash(row), compared: 2, revision: 7, checkedAt: '2026-12-29', mismatches: [] }
  const review = { hash: rowHash(row), status: 'approved' as const, reviewer: 'R', reviewedAt: '2027-01-02', comment: '', factSource: '' }
  it('approval counts only for the exact text that was reviewed', () => {
    expect(expand(row, 1, review, fact).review.status).toBe('approved')
    expect(expand({ ...row, meaning: 'edited' }, 1, review, fact).review.status).toBe('pending')
  })
  it('a word with nothing to compare is not called verified', () => {
    const role = (f: typeof fact) => expand(row, 1, undefined, f).sources[0]!.role
    expect(role(fact)).toBe('fact_verification')
    expect(role({ ...fact, compared: 0 })).toBe('reference_only')
  })
  it('CSV survives quotes, line breaks and German Excel semicolons', () => {
    const rows = [['a', 'b;c'], ['x "y"', 'line 1\nline 2']]
    expect(parseCsv(toCsv(rows))).toEqual(rows)
    expect(parseCsv('a;b\r\n1;"2;3"\r\n')).toEqual([['a', 'b'], ['1', '2;3']])
  })
})

describe('fact check catches wrong forms', () => {
  const tables = parseTables('x\n{{Deutsch Substantiv Übersicht\n|Genus=f\n|Nominativ Singular=Tür\n|Nominativ Plural=Türen\n}}\n{{Deutsch Verb Übersicht\n|Präsens_du=gehst\n|Präsens_er, sie, es=geht\n|Präteritum_ich=ging\n|Partizip II=gegangen\n|Hilfsverb=sein\n}}')
  const door = nouns.find((n) => n.de === 'Tür')!
  const go = verbs.find((v) => v.de === 'gehen')!
  it('passes right forms', () => { expect(compare(door, tables)).toEqual([]); expect(compare(go, tables)).toEqual([]) })
  it('reports a wrong article, plural and auxiliary', () => {
    expect(compare({ ...door, forms: { ...door.forms, article: 'der', plural: 'Türe' } }, tables)).toHaveLength(2)
    expect(compare({ ...go, forms: { ...go.forms, auxiliary: 'haben' } }, tables)[0]).toContain('auxiliary')
  })
  it('reports a missing table', () => expect(compare(door, [])).toEqual(['no forms table found']))
})
