/**
 * Reads the stage files in content/words/NN.txt and content/lessons/NN.txt. AI-drafted.
 * One word per line. Columns are split by |. The first line of a file is "# title".
 * [nouns]      der Apfel|Äpfel|English,other|sentence with ___|translation|extra clue
 *              plural: = same as singular, +en adds an ending, - none, ONLY plural-only
 * [verbs]      gehen|geht|ist gegangen|ging|English|sentence|translation|extra clue
 *              kochen|~|English|…    ~ means regular; auf+räumen marks a separable prefix; ~ist takes sein
 * [adjectives] word|English|sentence|translation|extra clue
 * [others]     word:type|English|sentence|translation|extra clue|rule|gap~English~answer|gap~English~answer
 */
import { existsSync, readFileSync } from 'node:fs'
import type { Cloze, Level } from '../src/engine/types.ts'
import type { Row } from './batch-01.ts'
import type { LessonText } from './grammar.ts'
import { RULES, type RuleKey } from './rules.ts'
import { nounRule, verbRule } from './stage-rows.ts'

const file = (kind: string, stage: number) => {
  const url = new URL(`./${kind}/${String(stage).padStart(2, '0')}.txt`, import.meta.url)
  return existsSync(url) ? readFileSync(url, 'utf8').replace(/\r/g, '') : null
}

/** Regular forms from the infinitive. Every one is compared with Wiktionary later. */
export function regularForms(prefix: string, base: string, aux: 'haben' | 'sein', reflexive: boolean) {
  const cut = base.replace(/e?n$/, '')
  const e = /[td]$|[^aeiouäöülrhmn][mn]$/.test(cut) ? 'e' : ''
  const noGe = /^(be|ver|er|ent|zer|ge|emp|miss|über|unter|wieder|wider|hinter)/.test(base) || base.endsWith('ieren')
  const tail = `${reflexive ? ' sich' : ''}${prefix ? ` ${prefix}` : ''}`
  return { er: `${cut}${e}t${tail}`, participle: `${prefix}${noGe ? '' : 'ge'}${cut}${e}t`, past: `${cut}${e}te${tail}`, aux }
}

const PLURAL = (de: string, p: string) => (p === '=' ? de : p.startsWith('+') ? de + p.slice(1) : p)
const use = (s: string): Cloze => { const [de, en, ok] = s.split('~') as [string, string, string]; return { de, en, accepted: ok.split(' / ') } }

export function parseWords(text: string, name: string): Row[] {
  type Draft = Omit<Row, 'wrong'>
  const drafts: Draft[] = []
  let part = ''
  for (const line of text.split('\n').map((l) => l.trim()).filter((l) => l && !l.startsWith('#'))) {
    if (line.startsWith('[')) { part = line.slice(1, -1); continue }
    const c = line.split('|').map((x) => x.trim())
    const fail = (why: string): never => { throw new Error(`${name}: ${why}: ${line}`) }
    const base = (en: string | undefined, gap: string | undefined, gapEn: string | undefined, extra: string | undefined, fill: string, to: string) => {
      if (!en || !gap || !gapEn) return fail('missing column')
      if (gap.split('___').length !== 2) return fail('needs exactly one gap')
      const list = en.split(',').map((x) => x.trim())
      return {
        meaning: list.slice(0, 2).map((x) => to + x).join('; '), clue: list.slice(0, 2).map((x) => to + x).join(', ') + (extra ? ` (${extra})` : ''),
        en: list, gap: [gap, gapEn, [fill]] as Row['gap'], ex: [gap.replace('___', fill), gapEn] as Row['ex'],
      }
    }
    if (part === 'nouns') {
      const [article, de] = c[0]!.split(' ') as ['der' | 'die' | 'das', string]
      if (!['der', 'die', 'das'].includes(article) || !de || c.length > 6) fail('noun format')
      const only = c[1] === 'ONLY'
      const plural = only || c[1] === '-' ? null : PLURAL(de, c[1]!)
      drafts.push({
        pos: 'noun', de, ...base(c[2], c[3], c[4], c[5], de, ''), rule: nounRule(only ? 'ONLY' : article, de, plural, true),
        forms: only ? { article: null, plural: null, pluralApplicability: 'plural_only' } : { article, plural, pluralApplicability: plural ? 'ordinary' : 'none' },
      })
    } else if (part === 'verbs') {
      const reflexive = c[0]!.startsWith('sich ')
      const [a, b] = c[0]!.replace(/^sich /, '').split('+') as [string, string | undefined]
      const prefix = b ? a : ''
      const bare = prefix + (b ?? a)
      const regular = c[1]!.startsWith('~')
      if (c.length > (regular ? 6 : 8)) fail('verb format')
      const [helper, participle] = regular ? [] : c[2]!.split(' ')
      const f = regular ? regularForms(prefix, b ?? a, c[1] === '~ist' ? 'sein' : 'haben', reflexive)
        : { er: c[1]!, participle: participle!, past: c[3]!, aux: helper === 'ist' ? 'sein' as const : 'haben' as const }
      if (!f.participle || !f.past) fail('verb forms')
      const rest = c.slice(regular ? 2 : 4)
      const separable = f.er.replace(' sich', '').includes(' ')
      drafts.push({
        pos: 'verb', de: (reflexive ? 'sich ' : '') + bare, ...base(rest[0], rest[1], rest[2], rest[3], bare, 'to '),
        rule: verbRule({ bare, reflexive, separable, participle: f.participle, aux: f.aux }),
        forms: { presentEr: f.er, participle: f.participle, auxiliary: f.aux, preteritum: f.past, separable, reflexive },
      })
    } else if (part === 'adjectives') {
      if (c.length > 5) fail('adjective format')
      drafts.push({ pos: 'adjective', de: c[0]!, ...base(c[1], c[2], c[3], c[4], c[0]!, ''), rule: 'adj_base', forms: {} })
    } else if (part === 'others') {
      const [de, pos] = c[0]!.split(':') as [string, 'adverb']
      const rule = c[5] as RuleKey
      if (c.length !== 8 || !(rule in RULES)) fail('other format')
      const governs = ({ prep_dative: 'dative', prep_accusative: 'accusative', prep_two_way: 'two_way', prep_genitive: 'genitive' } as const)[rule as 'prep_dative']
      drafts.push({ pos, de, ...base(c[1], c[2], c[3], c[4], de, ''), rule, forms: governs ? { governs } : {}, usage: [use(c[6]!), use(c[7]!)] })
    } else fail('no section')
  }
  // Wrong choices are neighbours of the same kind. The files are sorted by topic, so they are easy to mix up.
  const kind = (r: Draft) => (['noun', 'verb', 'adjective'].includes(r.pos) ? r.pos : 'other')
  return drafts.map((r) => {
    const pool = drafts.filter((x) => kind(x) === kind(r))
    const at = pool.indexOf(r)
    const taken = new Set(r.en.map((x) => x.toLowerCase()))
    const wrong: string[] = []
    const near = [...[2, 5, 8], ...pool.map((_, i) => i + 1)]
    for (const step of near) {
      if (wrong.length === 3) break
      const x = pool[(at + step) % pool.length]!
      if (x === r || x.en.some((e) => taken.has(e.toLowerCase()))) continue
      x.en.forEach((e) => taken.add(e.toLowerCase()))
      wrong.push((r.pos === 'verb' ? 'to ' : '') + x.en[0])
    }
    if (wrong.length !== 3) throw new Error(`${name}: ${r.de} has fewer than three wrong choices`)
    return { ...r, wrong: wrong as Row['wrong'] }
  })
}

/**
 * Lessons: "@ id | title", "= summary", "+ scope", "- exceptions", three "* point", three "> German | English",
 * four "? gap | English | answer || gap | English | answer".
 */
export function parseLessons(text: string, level: Level, name: string): LessonText[] {
  return text.split(/^@ /m).slice(1).map((block) => {
    const [head, ...lines] = block.trim().split('\n').map((l) => l.trim()).filter(Boolean)
    const [id, title] = head!.split(' | ') as [string, string]
    const get = (mark: string) => lines.filter((l) => l.startsWith(`${mark} `)).map((l) => l.slice(2).trim())
    const tidy = (s: string) => s.split(' | ').map((x) => x.trim()).join('|')
    const tests = get('?').map((l) => l.split(' || ').map(tidy) as [string, string])
    const examples = get('>').map((l) => l.split(' | ') as [string, string])
    const [summary, scope, exceptions, points] = [get('=')[0], get('+')[0], get('-')[0], get('*')]
    const good = summary && scope && exceptions && points.length === 3 && examples.length === 3 && examples.every((e) => e.length === 2)
      && tests.length === 4 && tests.every((t) => t.length === 2 && t.every((x) => x.split('|').length === 3 && x.split('___').length === 2))
    if (!title || !good || lines.length !== 13) throw new Error(`${name}: lesson ${id} is not complete`)
    return { id, level, title, summary, scope, exceptions, points, examples, tests }
  })
}

export interface StageFile { title: string; rows: Row[] }
export const readStage = (stage: number): StageFile | null => {
  const text = file('words', stage)
  return text === null ? null : { title: text.match(/^# (.+)/)?.[1] ?? `Stage ${stage}`, rows: parseWords(text, `words/${stage}`) }
}
export const readLessons = (stage: number, level: Level): LessonText[] => parseLessons(file('lessons', stage) ?? '', level, `lessons/${stage}`)
