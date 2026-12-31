import { describe, expect, it } from 'vitest'
import { evaluate } from '../../src/engine/evaluate.ts'
import { searchKeys } from '../../src/engine/normalise.ts'
import { buildQuestion, templatesFor } from '../../src/engine/questions.ts'
import type { FacetId } from '../../src/engine/types.ts'
import { noun, verb } from './fixtures.ts'

const door = noun('de-tuer', 1, 1, {
  headword: 'Tür', forms: { article: 'die', plural: 'Türen', pluralApplicability: 'ordinary' },
  assessment: { ...noun('x', 1, 1).assessment, acceptedDe: ['Tür'], acceptedEn: ['door'], cloze: { de: 'Mach die ___ zu!', en: 'Close the door!', accepted: ['Tür'] } },
})
const street = noun('de-str', 1, 1, { headword: 'Straße', assessment: { ...door.assessment, acceptedDe: ['Straße'], acceptedEn: ['street', 'road'] } })
const ask = (e: typeof door, f: FacetId, i: 0 | 1, answer: string) => evaluate(buildQuestion(e, f, templatesFor(f)[i]), answer)

describe('AC28: normalisation', () => {
  it('trims, collapses spaces, drops final punctuation, composes umlauts', () => {
    expect(ask(door, 'headword', 0, '  die   Tu\u0308r. ').outcome).toBe('correct')
    expect(ask(door, 'plural', 0, 'die   Türen').outcome).toBe('correct')
  })
  it('keeps umlauts and ß distinct: substitutions are near misses, plain vowels are wrong', () => {
    expect(ask(door, 'headword', 0, 'die Tuer')).toMatchObject({ outcome: 'near_miss', note: 'umlaut' })
    expect(ask(door, 'headword', 0, 'die Tur').outcome).toBe('wrong')
    expect(ask(street, 'headword', 0, 'die Strasse').outcome).toBe('near_miss')
    expect(ask(door, 'plural', 0, 'Tueren').outcome).toBe('near_miss')
  })
  it('word recall tolerates case with a label; form checks do not', () => {
    expect(ask(door, 'headword', 0, 'die tür')).toMatchObject({ outcome: 'correct', note: 'capitalisation' })
    expect(ask(door, 'plural', 0, 'türen')).toMatchObject({ outcome: 'near_miss', note: 'capitalisation' })
  })
  it('FR-218: a noun is written with its article; without it the answer is nearly right, with another it is wrong', () => {
    expect(ask(door, 'headword', 0, 'Tür')).toMatchObject({ outcome: 'near_miss', note: 'incomplete' })
    expect(ask(door, 'headword', 1, 'der Tür')).toMatchObject({ outcome: 'wrong', note: 'wrong_article' })
    expect(ask(noun('de-e', 1, 1, { headword: 'Eltern', forms: { plural: 'Eltern', pluralApplicability: 'plural_only' }, assessment: { ...door.assessment, acceptedDe: ['Eltern'] } }), 'headword', 0, 'die Eltern')).toMatchObject({ outcome: 'correct' })
  })
  it('FR-218: the Perfekt is one answer with its helper verb', () => {
    const go = verb('de-go', 1, 1)
    for (const a of ['ist gegangen', 'er ist gegangen', 'sie ist gegangen']) expect(ask(go, 'participle', 0, a).outcome).toBe('correct')
    expect(ask(go, 'participle', 1, 'gegangen')).toMatchObject({ outcome: 'near_miss', note: 'incomplete' })
    expect(ask(go, 'participle', 1, 'hat gegangen').outcome).toBe('wrong')
    const lie = verb('de-lie', 1, 1, { headword: 'sich hinlegen', forms: { ...go.forms, participle: 'hingelegt', auxiliary: 'haben', reflexive: true } })
    for (const a of ['hat sich hingelegt', 'hat hingelegt']) expect(ask(lie, 'participle', 0, a).outcome).toBe('correct')
  })
  it('accepts curated synonyms only', () => {
    expect(ask(street, 'meaning', 1, 'the road').outcome).toBe('correct')
    expect(ask(street, 'meaning', 1, 'way').outcome).toBe('wrong')
  })
  it('accepts curated alternate plurals', () => {
    const e = noun('de-park', 1, 1, { headword: 'Park', forms: { article: 'der', plural: 'Parks', pluralApplicability: 'ordinary' }, assessment: { ...door.assessment, acceptedForms: { plural: ['Pärke'] } } })
    expect(ask(e, 'plural', 0, 'Pärke').outcome).toBe('correct')
    expect(ask(e, 'plural', 0, 'Parken').outcome).toBe('wrong')
  })
  it('never fuzzy-matches articles or conjugations', () => {
    expect(ask(door, 'article', 0, 'der').outcome).toBe('wrong')
    expect(ask(door, 'article', 1, 'das Tür').outcome).toBe('wrong')
    const go = verb('de-go', 1, 1)
    expect(ask(go, 'present_du', 0, 'geht').outcome).toBe('wrong')
    expect(ask(go, 'present_du', 1, 'du gehst').outcome).toBe('correct')
    expect(ask(go, 'auxiliary', 1, 'hat').outcome).toBe('wrong')
    expect(ask(go, 'auxiliary', 1, 'ist').outcome).toBe('correct')
  })
  it('search keys find a word without umlaut keys', () => {
    expect(searchKeys('Tür')).toEqual(['tür', 'tuer', 'tur'])
    expect(searchKeys('Straße')).toContain('strasse')
  })
})
