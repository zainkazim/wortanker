/** Turns the compact lines of stages.ts into the same rows that batch 1 uses. */
import type { Cloze, Forms, Level } from '../src/engine/types.ts'
import type { Row } from './batch-01.ts'
import type { RuleKey } from './rules.ts'
import { A2, B1, B2, type StageText } from './stages.ts'

/** Case, rule and two sentences for words that are about use, not forms. */
const u = (line: string): Cloze => { const [de, en, ok] = line.split('|') as [string, string, string]; return { de, en, accepted: ok.split(' / ') } }
const USE: Record<string, { rule: RuleKey; governs?: Forms['governs']; usage: [string, string] }> = {
  trotzdem: { rule: 'adverb_first', usage: ['Es ist kalt. Trotzdem ___ schwimmen. (wir gehen)|It is cold. We are going swimming anyway.|gehen wir', 'Er ist müde. Trotzdem ___ weiter. (er arbeitet)|He is tired. He keeps working anyway.|arbeitet er'] },
  deshalb: { rule: 'adverb_first', usage: ['Ich bin krank. Deshalb ___ zu Hause. (ich bleibe)|I am ill. That is why I am staying at home.|bleibe ich', 'Es regnet. Deshalb ___ den Bus. (wir nehmen)|It is raining. That is why we are taking the bus.|nehmen wir'] },
  vielleicht: { rule: 'adverb_first', usage: ['Vielleicht ___ morgen. (sie kommt)|Maybe she will come tomorrow.|kommt sie', 'Vielleicht ___ recht. (du hast)|Maybe you are right.|hast du'] },
  ungefähr: { rule: 'adverb_fixed', usage: ['Das dauert ___ eine Stunde, ich bin nicht sicher. (genau / ungefähr)|That takes about an hour, I am not sure.|ungefähr', 'Es sind ___ hundert Leute da, vielleicht auch mehr. (genau / ungefähr)|There are about a hundred people, maybe more.|ungefähr'] },
  dass: { rule: 'verb_last_any', usage: ['Ich weiß, dass er in Bonn ___. (er wohnt)|I know that he lives in Bonn.|wohnt', 'Sie sagt, dass sie keine Zeit ___. (sie hat)|She says that she has no time.|hat'] },
  während: { rule: 'prep_genitive', governs: 'genitive', usage: ['während ___ Films (der Film)|during the film|des', 'während ___ Pause (die Pause)|during the break|der'] },
  gegen: { rule: 'prep_accusative', governs: 'accusative', usage: ['Er ist gegen ___ Vorschlag. (der Vorschlag)|He is against the suggestion.|den', 'Das Auto fährt gegen ___ Baum. (ein, der Baum)|The car drives into a tree.|einen'] },
  obwohl: { rule: 'verb_last_any', usage: ['Er kommt, obwohl er keine Zeit ___. (er hat)|He is coming although he has no time.|hat', 'Obwohl es regnet, ___ spazieren. (wir gehen)|Although it is raining, we are going for a walk.|gehen wir'] },
  damit: { rule: 'verb_last_any', usage: ['Ich schreibe es auf, damit ich es nicht ___. (ich vergesse)|I write it down so that I do not forget it.|vergesse', 'Sprich lauter, damit ich dich ___. (ich höre)|Speak louder so that I can hear you.|höre'] },
  sobald: { rule: 'verb_last_any', usage: ['Ich schreibe dir, sobald ich zu Hause ___. (ich bin)|I will text you as soon as I am home.|bin', 'Sobald der Film endet, ___ wir. (gehen)|As soon as the film ends, we will go.|gehen'] },
  außerdem: { rule: 'adverb_first', usage: ['Das Zimmer ist klein. Außerdem ___ zu teuer. (es ist)|The room is small. Besides, it is too expensive.|ist es', 'Ich habe Hunger. Außerdem ___ müde. (ich bin)|I am hungry. Besides, I am tired.|bin ich'] },
  allerdings: { rule: 'adverb_first', usage: ['Das Hotel ist schön. Allerdings ___ weit weg. (es liegt)|The hotel is nice. However, it is far away.|liegt es', 'Ich komme gern. Allerdings ___ wenig Zeit. (ich habe)|I would love to come. However, I have little time.|habe ich'] },
  trotz: { rule: 'prep_genitive', governs: 'genitive', usage: ['trotz ___ Problems (das Problem)|despite the problem|des', 'trotz ___ Verspätung (die Verspätung)|despite the delay|der'] },
  wegen: { rule: 'prep_genitive', governs: 'genitive', usage: ['wegen ___ Unfalls (der Unfall)|because of the accident|des', 'wegen ___ Krankheit (die Krankheit)|because of the illness|der'] },
  dennoch: { rule: 'adverb_first', usage: ['Das Risiko war groß. Dennoch ___ Erfolg. (sie hatten)|The risk was high. Nevertheless they were successful.|hatten sie', 'Er war krank. Dennoch ___ zur Arbeit. (er ging)|He was ill. Nevertheless he went to work.|ging er'] },
  folglich: { rule: 'adverb_first', usage: ['Die Kosten steigen. Folglich ___ die Preise. (steigen)|Costs are rising. Consequently prices are rising.|steigen', 'Niemand war da. Folglich ___ wieder. (wir gingen)|Nobody was there. Consequently we left again.|gingen wir'] },
  hingegen: { rule: 'adverb_fixed', usage: ['Tom ist laut, seine Schwester ___ ist ruhig. (deshalb / hingegen)|Tom is loud; his sister, on the other hand, is quiet.|hingegen', 'Im Norden regnet es, im Süden ___ scheint die Sonne. (folglich / hingegen)|It is raining in the north; in the south, on the other hand, the sun is shining.|hingegen'] },
  sofern: { rule: 'verb_last_any', usage: ['Wir grillen, sofern das Wetter gut ___. (es ist)|We will have a barbecue provided that the weather is good.|ist', 'Sofern du Zeit hast, ___ morgen. (wir beginnen)|Provided that you have time, we will begin tomorrow.|beginnen wir'] },
  indem: { rule: 'verb_last_any', usage: ['Man spart Geld, indem man weniger ___. (man kauft)|You save money by buying less.|kauft', 'Du hilfst mir, indem du mir ___. (du zuhörst)|You help me by listening to me.|zuhörst'] },
  aufgrund: { rule: 'prep_genitive', governs: 'genitive', usage: ['aufgrund ___ Streiks (der Streik)|due to the strike|des', 'aufgrund ___ Nachfrage (die Nachfrage)|due to the demand|der'] },
  hinsichtlich: { rule: 'prep_genitive', governs: 'genitive', usage: ['hinsichtlich ___ Preises (der Preis)|with regard to the price|des', 'hinsichtlich ___ Qualität (die Qualität)|with regard to the quality|der'] },
}

const SEIN_FACT = new Set(['bleiben', 'passieren', 'gelingen', 'scheitern', 'geschehen'])
const WEAK = new Set(['Kollege', 'Nachbar', 'Junge', 'Kunde', 'Herr', 'Tourist', 'Patient', 'Polizist', 'Präsident', 'Journalist', 'Praktikant', 'Experte', 'Zeuge', 'Held', 'Erbe', 'Bauer', 'Neffe', 'Löwe', 'Affe', 'Hase', 'Gedanke', 'Christ', 'Assistent', 'Soldat', 'Pilot', 'Automat', 'Elefant', 'Bär', 'Kandidat', 'Buchstabe', 'Glaube', 'Wille', 'Konsument', 'Produzent', 'Idiot', 'Planet', 'Lieferant', 'Spezialist', 'Name', 'Fotograf', 'Demonstrant'])

export function nounRule(article: string, de: string, plural: string | null, file = false): RuleKey {
  if (!plural && article === 'ONLY') return 'plural_only'
  if (WEAK.has(de)) return 'n_noun'
  if (file) {
    if (article === 'die' && plural === `${de}nen`) return 'in_suffix'
    if (article === 'das' && /(chen|lein)$/.test(de) && plural === de) return 'chen_neuter'
    if (article === 'der' && /(tag|woch|Januar|Februar|März|April|Mai|Juni|Juli|August|September|Oktober|November|Dezember|Frühling|Sommer|Herbst|Winter|mittag|abend)$/.test(de) && /^(Mon|Diens|Mitt|Donners|Frei|Sams|Sonn|Jan|Feb|Mär|Apr|Mai|Jun|Jul|Aug|Sep|Okt|Nov|Dez|Früh|Som|Her|Win|Vor|Nach)/.test(de)) return 'time_masc'
  }
  if (article === 'die' && de.endsWith('ung')) return 'ung_fem'
  if (article === 'die' && /(heit|keit|schaft|ät|ion)$/.test(de)) return 'heit_fem'
  if (article === 'das' && /[a-zäöü]en$/.test(de)) return 'verb_noun'
  if (article === 'die' && de.endsWith('e') && (!plural || plural === `${de}n`)) return 'e_fem'
  return 'gender_fact'
}
export function verbRule(v: { bare: string; reflexive: boolean; separable: boolean; participle: string; aux: string }): RuleKey {
  if (v.separable) return 'separable'
  if (SEIN_FACT.has(v.bare)) return 'sein_fact'
  if (v.reflexive) return 'reflexive'
  if (v.aux === 'sein') return 'sein_move'
  if (v.bare === 'gefallen') return 'dative_like'
  if (!v.participle.startsWith('ge') || /^ge/.test(v.bare)) return 'inseparable_any'
  const stem = v.bare.replace(/e?n$/, '')
  return [`ge${stem}t`, `ge${stem}et`].includes(v.participle) ? 'regular' : 'strong'
}

function parse(text: StageText): Row[] {
  const lines = (block: string) => block.trim().split('\n').map((l) => l.split('|'))
  const base = (en: string, wrong: string, gap: string, gapEn: string, extra: string | undefined, fill: string, to: string) => {
    const list = en.split(',')
    const w = wrong.split(',').map((x) => to + x)
    if (w.length !== 3) throw new Error(`${fill}: needs three wrong choices`)
    return {
      meaning: list.slice(0, 2).map((x) => to + x).join('; '), clue: list.slice(0, 2).map((x) => to + x).join(', ') + (extra ? ` (${extra})` : ''),
      en: list, wrong: w as Row['wrong'], gap: [gap, gapEn, [fill]] as Row['gap'], ex: [gap.replace('___', fill), gapEn] as Row['ex'],
    }
  }
  return [
    ...lines(text.nouns).map(([word, pl, en, wrong, gap, gapEn, extra]): Row => {
      const [article, de] = word!.split(' ') as ['der' | 'die' | 'das', string]
      const only = pl === 'ONLY'
      const plural = only || pl === '-' ? null : pl!
      return {
        pos: 'noun', de, ...base(en!, wrong!, gap!, gapEn!, extra, de, ''), rule: nounRule(only ? 'ONLY' : article, de, plural),
        forms: only ? { article: null, plural: null, pluralApplicability: 'plural_only' } : { article, plural, pluralApplicability: plural ? 'ordinary' : 'none' },
      }
    }),
    ...lines(text.verbs).map(([de, er, perfekt, past, en, wrong, gap, gapEn, extra]): Row => {
      const [helper, participle] = perfekt!.split(' ') as [string, string]
      const reflexive = de!.startsWith('sich ')
      const bare = de!.replace(/^sich /, '')
      const separable = er!.replace(' sich', '').includes(' ')
      const auxiliary = helper === 'ist' ? 'sein' : 'haben'
      return {
        pos: 'verb', de: de!, ...base(en!, wrong!, gap!, gapEn!, extra, bare, 'to '), rule: verbRule({ bare, reflexive, separable, participle, aux: auxiliary }),
        forms: { presentEr: er!, participle, auxiliary, preteritum: past!, separable, reflexive },
      }
    }),
    ...lines(text.adjectives).map(([de, en, wrong, gap, gapEn, extra]): Row => ({ pos: 'adjective', de: de!, ...base(en!, wrong!, gap!, gapEn!, extra, de!, ''), rule: 'adj_base', forms: {} })),
    ...lines(text.others).map(([word, en, wrong, gap, gapEn, extra]): Row => {
      const [de, pos] = word!.split(':') as [string, 'adverb']
      const use = USE[de]
      if (!use) throw new Error(`${de}: no usage sentences`)
      return { pos, de, ...base(en!, wrong!, gap!, gapEn!, extra, de, ''), rule: use.rule, forms: use.governs ? { governs: use.governs } : {}, usage: use.usage.map(u) }
    }),
  ]
}
export const FIRST_ROWS: Partial<Record<Level, Row[]>> = { A2: parse(A2), B1: parse(B1), B2: parse(B2) }
