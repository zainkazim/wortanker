import { createHash } from 'node:crypto'
import type { Entry, FacetId } from '../src/engine/types.ts'
import { adjectives, nouns, others, variants, verbs, type Row } from './batch-01.ts'
import { CONTENT } from './config.ts'
import { RULES } from './rules.ts'

export interface ReviewRecord { hash: string; status: 'approved' | 'rejected'; reviewer: string; reviewedAt: string; comment: string; factSource: string }
/** `compared` is 0 for words without a forms table, such as prepositions. A reviewer must source those. */
export interface FactRecord { hash: string; compared: number; revision: number; checkedAt: string; mismatches: string[] }

const PRETERITUM_REQUIRED = new Set(['sein', 'haben', 'werden', 'können', 'müssen', 'wollen', 'mögen'])

export const slug = (s: string) => s.toLowerCase().replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/ß/g, 'ss').replace(/[^a-z0-9]+/g, '-')

export function requiredFacets(r: Row): FacetId[] {
  const f = r.forms
  const out: FacetId[] = ['headword', 'meaning']
  if (r.pos === 'noun') {
    if (f.article) out.push('article')
    if (f.pluralApplicability === 'ordinary') out.push('plural')
  } else if (r.pos === 'verb') {
    out.push('present_du', 'present_er')
    if (f.participle) out.push('participle')
    if (f.auxiliary) out.push('auxiliary')
    if (PRETERITUM_REQUIRED.has(r.de)) out.push('preteritum')
  } else if (r.pos === 'adjective') {
    if (f.comparative) out.push('comparative')
    if (f.superlative) out.push('superlative')
  } else out.push('usage')
  return out
}

/** Fingerprint of everything a reviewer approves. Any edit voids the approval. */
export const rowHash = (r: Row) =>
  createHash('sha256').update(JSON.stringify([r, RULES[r.rule], variants[r.de] ?? null])).digest('hex').slice(0, 16)

/** Mixes word types: each ten has 5 nouns, 3 verbs, 1 adjective and 1 other word (or a second adjective). */
export function orderedRows(): Row[] {
  const extra = [...others, ...adjectives.slice(10)]
  return Array.from({ length: 10 }, (_, g) => [
    ...nouns.slice(g * 5, g * 5 + 5), ...verbs.slice(g * 3, g * 3 + 3), adjectives[g]!, extra[g]!,
  ]).flat()
}

export function expand(r: Row, order: number, review?: ReviewRecord, fact?: FactRecord): Entry {
  const hash = rowHash(r)
  const approved = review?.hash === hash ? review : undefined
  const checked = fact?.hash === hash && fact.compared > 0 && fact.mismatches.length === 0 ? fact : undefined
  const alt = variants[r.de]
  return {
    id: `de-${slug(r.de)}-${r.pos}`,
    headword: r.de, partOfSpeech: r.pos, level: 'A1', order, batchId: Math.ceil(order / CONTENT.batchSize),
    publicationStatus: approved?.status === 'approved' ? 'reviewed' : 'draft',
    senses: [{ id: 'sense-1', meaningEn: r.meaning, exampleDe: r.ex[0], exampleEn: r.ex[1] }],
    forms: r.forms,
    requiredFacetIds: requiredFacets(r),
    explanation: RULES[r.rule],
    assessment: {
      clueEn: r.clue, acceptedDe: [r.de, ...(alt?.de ?? [])], acceptedEn: r.en, distractorsEn: r.wrong,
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
