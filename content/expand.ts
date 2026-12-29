import { createHash } from 'node:crypto'
import { LEVELS } from '../src/engine/levels.ts'
import type { Entry, FacetId, Lesson, Level } from '../src/engine/types.ts'
import { adjectives, nouns, others, variants, verbs, type Row } from './batch-01.ts'
import { difficulty, verbShape } from './difficulty.ts'
import { LESSONS, type LessonText } from './grammar.ts'
import { RULES } from './rules.ts'
import { readLessons, readStage } from './stage-files.ts'
import { FIRST_ROWS } from './stage-rows.ts'

export interface ReviewRecord { hash: string; status: 'approved' | 'rejected'; reviewer: string; reviewedAt: string; comment: string; factSource: string }
/** `compared` is 0 for words without a forms table, such as prepositions. A reviewer must source those. */
export interface FactRecord { hash: string; compared: number; revision: number; checkedAt: string; mismatches: string[] }

const PRETERITUM_REQUIRED = new Set(['sein', 'haben', 'werden', 'können', 'müssen', 'wollen', 'mögen'])

export const slug = (s: string) => s.toLowerCase().replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/ß/g, 'ss').replace(/[^a-z0-9]+/g, '-')

/**
 * Three word checks each, and only the forms a learner cannot predict. Regular endings are taught in a lesson instead.
 * This keeps a stage near 60% words and 40% grammar.
 */
export function requiredFacets(r: Row): FacetId[] {
  const f = r.forms
  const out: FacetId[] = ['headword', 'meaning', 'context']
  if (r.pos === 'noun') {
    if (f.article) out.push('article')
    if (f.pluralApplicability === 'ordinary') out.push('plural')
  } else if (r.pos === 'verb') {
    if (f.presentDu && PRETERITUM_REQUIRED.has(r.de)) out.push('present_du')
    if (verbShape(r).changesInPresent || f.separable) out.push('present_er')
    if (f.participle) out.push('participle')
    if (f.auxiliary) out.push('auxiliary')
    if (PRETERITUM_REQUIRED.has(r.de)) out.push('preteritum')
  } else if (r.pos !== 'adjective') out.push('usage') // comparison is an A2 lesson
  return out
}

/** Fingerprint of everything a reviewer approves. Any edit voids the approval. */
export const rowHash = (r: Row) =>
  createHash('sha256').update(JSON.stringify([r, RULES[r.rule], variants[r.de] ?? null])).digest('hex').slice(0, 16)

export interface Place { level: Level; batchId: number; order: number; distractorsDe: string[] }
export function expand(r: Row, at: Place, review?: ReviewRecord, fact?: FactRecord): Entry {
  const hash = rowHash(r)
  const approved = review?.hash === hash ? review : undefined
  const checked = fact?.hash === hash && fact.compared > 0 && fact.mismatches.length === 0 ? fact : undefined
  const alt = variants[r.de]
  return {
    id: `de-${slug(r.de)}-${r.pos}`,
    headword: r.de, partOfSpeech: r.pos, level: at.level, order: at.order, batchId: at.batchId,
    publicationStatus: approved?.status === 'approved' ? 'reviewed' : 'draft',
    senses: [{ id: 'sense-1', meaningEn: r.meaning, exampleDe: r.ex[0], exampleEn: r.ex[1] }],
    forms: r.forms,
    requiredFacetIds: requiredFacets(r),
    difficulty: difficulty(r, at.level),
    explanation: RULES[r.rule],
    assessment: {
      clueEn: r.clue, acceptedDe: [r.de, ...(alt?.de ?? [])], acceptedEn: r.en, distractorsEn: r.wrong, distractorsDe: at.distractorsDe,
      cloze: { de: r.gap[0], en: r.gap[1], accepted: r.gap[2] ?? [r.de] },
      ...(alt?.forms ? { acceptedForms: alt.forms } : {}),
      ...(r.usage?.length ? { usage: r.usage } : {}),
    },
    sources: [
      {
        id: 'wiktionary-de', title: `Wiktionary (German): ${r.de}`,
        url: checked ? `https://de.wiktionary.org/w/index.php?oldid=${checked.revision}` : `https://de.wiktionary.org/wiki/${encodeURIComponent(r.de)}`,
        locator: checked ? `Forms table, revision ${checked.revision}, compared automatically on ${checked.checkedAt}` : 'Not yet checked',
        role: checked ? 'fact_verification' : 'reference_only', permissionStatus: 'reference_only', license: null, attribution: null,
      },
      ...(approved?.factSource ? [{
        id: 'reviewer-source', title: `Source named by the reviewer: ${r.de}`, url: approved.factSource, locator: `Checked by ${approved.reviewer}`,
        role: 'fact_verification' as const, permissionStatus: 'reference_only' as const, license: null, attribution: null,
      }] : []),
      {
        id: 'wortanker', title: 'Wortanker: original meanings, examples and explanations', url: 'https://example.invalid/wortanker/content',
        locator: approved ? `Reviewed by ${approved.reviewer}` : 'AI-assisted draft, awaiting language review',
        role: 'licensed_text', permissionStatus: 'original', license: null, attribution: null,
      },
    ],
    review: { status: approved?.status ?? 'pending', reviewer: approved?.reviewer ?? null, reviewedAt: approved?.reviewedAt ?? null },
  }
}

const lessonHash = (l: LessonText) => createHash('sha256').update(JSON.stringify(l)).digest('hex').slice(0, 16)
function expandLesson(l: LessonText, batchId: number, order: number, review?: ReviewRecord): Entry {
  const approved = review?.hash === lessonHash(l) ? review : undefined
  const cloze = (s: string) => { const [de, en, ok] = s.split('|') as [string, string, string]; return { de, en, accepted: ok.split(' / ') } }
  const tests = l.tests.map(([a, b]) => [cloze(a), cloze(b)] as Lesson['tests'][number])
  return {
    id: `grammar-${l.id}`, headword: l.title, partOfSpeech: 'grammar', level: l.level, order, batchId,
    publicationStatus: approved?.status === 'approved' ? 'reviewed' : 'draft',
    senses: [{ id: 'sense-1', meaningEn: l.summary, exampleDe: l.examples[0]![0], exampleEn: l.examples[0]![1] }],
    forms: {}, requiredFacetIds: ['rule_1', 'rule_2', 'rule_3', 'rule_4'],
    difficulty: { points: BASE_LESSON[l.level], reasons: ['grammar lesson'] },
    lesson: { points: l.points, examples: l.examples, tests },
    explanation: { summaryEn: l.summary, scope: l.scope, exceptions: l.exceptions },
    assessment: { clueEn: l.title, acceptedDe: [], acceptedEn: [], distractorsEn: [], distractorsDe: [], cloze: tests[0]![0] },
    sources: [
      ...(approved?.factSource ? [{
        id: 'reviewer-source', title: `Source named by the reviewer: ${l.title}`, url: approved.factSource, locator: `Checked by ${approved.reviewer}`,
        role: 'fact_verification' as const, permissionStatus: 'reference_only' as const, license: null, attribution: null,
      }] : []),
      {
        id: 'wortanker', title: 'Wortanker: original grammar lesson', url: 'https://example.invalid/wortanker/content',
        locator: approved ? `Reviewed by ${approved.reviewer}` : 'AI-assisted draft, awaiting language review',
        role: 'licensed_text', permissionStatus: 'original', license: null, attribution: null,
      },
    ],
    review: { status: approved?.status ?? 'pending', reviewer: approved?.reviewer ?? null, reviewedAt: approved?.reviewedAt ?? null },
  }
}
const BASE_LESSON: Record<Level, number> = { A1: 2, A2: 4, B1: 6, B2: 8 }

/** Easy to hard, with nouns, verbs and other words spread evenly. */
export function orderRows(rows: Row[], level: Level): Row[] {
  const kind = (r: Row) => (['noun', 'verb', 'adjective'].includes(r.pos) ? r.pos : 'other')
  return [...Map.groupBy(rows, kind).values()].flatMap((group) => {
    const sorted = group.map((r) => ({ r, p: difficulty(r, level).points })).sort((a, b) => a.p - b.p)
    return sorted.map(({ r }, i) => ({ r, at: (i + 0.5) / sorted.length }))
  }).sort((a, b) => a.at - b.at).map((x) => x.r)
}

/** Three words of the same kind from the same stage that cannot also be right. */
function wrongWords(r: Row, stage: Row[]): string[] {
  const right = new Set(r.en.map((x) => x.toLowerCase()))
  const simple = (x: Row) => ['noun', 'verb', 'adjective'].includes(x.pos)
  const pool = stage.filter((x) => x !== r && (simple(r) ? x.pos === r.pos : !simple(x)) && !x.en.some((e) => right.has(e.toLowerCase())) && !(r.gap[2] ?? []).includes(x.de))
  const start = stage.indexOf(r)
  return [3, 11, 19].map((n, i) => pool[(start + n) % pool.length] ?? pool[i]!)
    .reduce<Row[]>((out, x) => { let y = x; while (out.includes(y)) y = pool[(pool.indexOf(y) + 1) % pool.length]!; return [...out, y] }, [])
    .map((x) => x.de.replace(/^sich /, ''))
}

export interface Item { id: string; hash: string; row: Row | null; entry(review?: ReviewRecord, fact?: FactRecord): Entry }
/** A grammar lesson follows words 10, 30, 50, 70 and 90. */
export function allItems(): Item[] {
  const firstRows: Partial<Record<Level, Row[]>> = { A1: [...nouns, ...verbs, ...adjectives, ...others], ...FIRST_ROWS }
  const stages = LEVELS.flatMap(({ level, first, last }) => Array.from({ length: last - first + 1 }, (_, i) => ({ level, stage: first + i, isFirst: i === 0 })))
  return stages.flatMap(({ level, stage, isFirst }) => {
    const rows = orderRows((isFirst ? firstRows[level] : readStage(stage)?.rows) ?? [], level)
    const lessons = isFirst ? LESSONS.filter((l) => l.level === level) : readLessons(stage, level)
    return rows.flatMap((row, i): Item[] => {
      const place: Place = { level, batchId: stage, order: (stage - 1) * 100 + i + 1, distractorsDe: wrongWords(row, rows) }
      const lesson = i % 20 === 9 ? lessons[(i - 9) / 20] : undefined
      return [
        { id: `de-${slug(row.de)}-${row.pos}`, hash: rowHash(row), row, entry: (r, f) => expand(row, place, r, f) },
        ...(lesson ? [{ id: `grammar-${lesson.id}`, hash: lessonHash(lesson), row: null, entry: (r?: ReviewRecord) => expandLesson(lesson, stage, place.order, r) }] : []),
      ]
    })
  })
}
