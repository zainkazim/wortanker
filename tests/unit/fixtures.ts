import { DEFAULT_SETTINGS, POLICY } from '../../src/engine/policy.ts'
import type { AttemptEvent, Corpus, Entry, FacetId, FacetState, Manifest, Snapshot, UserState, WordState } from '../../src/engine/types.ts'

export const V = 'test-1'
export const utc = (s: string) => Date.parse(s)
/** 10:00 in Berlin, winter time. */
export const T0 = utc('2026-12-29T09:00:00Z')
export const H = 3_600_000

export function noun(id: string, order: number, batchId: number, over: Partial<Entry> = {}): Entry {
  return {
    id, headword: 'Entscheidung', partOfSpeech: 'noun', level: 'A2', order, batchId, publicationStatus: 'draft',
    senses: [{ id: 's1', meaningEn: 'decision', exampleDe: 'Das ist eine wichtige Entscheidung.', exampleEn: 'That is an important decision.' }],
    forms: { article: 'die', plural: 'Entscheidungen', pluralApplicability: 'ordinary' },
    requiredFacetIds: ['headword', 'meaning', 'article', 'plural'],
    difficulty: { points: 2, reasons: [] },
    explanation: { summaryEn: 'Nouns ending in -ung are feminine.', scope: 'Nouns formed with -ung.', exceptions: 'Short words such as der Sprung.' },
    assessment: {
      clueEn: 'decision', acceptedDe: ['Entscheidung'], acceptedEn: ['decision', 'choice'], distractorsEn: ['invitation', 'explanation', 'experience'], distractorsDe: ['Einladung', 'Erklärung', 'Erfahrung'],
      cloze: { de: 'Das war eine gute ___.', en: 'That was a good decision.', accepted: ['Entscheidung'] },
    },
    sources: [], review: { status: 'pending', reviewer: null, reviewedAt: null }, ...over,
  }
}
export function verb(id: string, order: number, batchId: number, over: Partial<Entry> = {}): Entry {
  return noun(id, order, batchId, {
    headword: 'gehen', partOfSpeech: 'verb',
    senses: [{ id: 's1', meaningEn: 'to go', exampleDe: 'Ich gehe nach Hause.', exampleEn: 'I am going home.' }],
    forms: { presentDu: 'gehst', presentEr: 'geht', participle: 'gegangen', auxiliary: 'sein', preteritum: 'ging', separable: false, reflexive: false },
    requiredFacetIds: ['headword', 'meaning', 'present_du', 'present_er', 'participle', 'auxiliary'],
    assessment: {
      clueEn: 'to go (on foot)', acceptedDe: ['gehen'], acceptedEn: ['go', 'walk'], distractorsEn: ['to stand', 'to give', 'to see'], distractorsDe: ['stehen', 'geben', 'sehen'],
      cloze: { de: 'Ich muss nach Hause ___.', en: 'I have to go home.', accepted: ['gehen'] },
    }, ...over,
  })
}

export function corpusOf(batches: Entry[][], plannedBatches = 25, levels: Manifest['levels'] = [{ level: 'A1', name: 'Harbour', first: 1, last: 25 }]): Corpus {
  const entries = new Map(batches.flat().map((e) => [e.id, e]))
  return {
    entries,
    manifest: {
      corpusVersion: V, policyVersion: POLICY.version, status: 'draft', plannedEntries: 2500, plannedBatches, levels,
      batches: batches.map((b, i) => ({ id: i + 1, title: `Batch ${i + 1}`, file: `batch-${i + 1}.json`, entryIds: b.map((e) => e.id) })),
      history: [V], changes: [],
    },
  }
}
/** Two batches: 100 words (one verb) and 3 words. */
export const bigCorpus = () => corpusOf([
  Array.from({ length: 100 }, (_, i) => (i === 50 ? verb : noun)(`de-a${i}`, i + 1, 1)),
  [noun('de-b0', 101, 2), noun('de-b1', 102, 2), verb('de-b2', 103, 2)],
])

export const facet = (over: Partial<FacetState> = {}): FacetState => ({
  status: 'certified', firstPass: { at: T0 - 48 * H, sessionId: 's0', templateId: 't0' }, certifiedAt: T0 - 24 * H, reviewStep: 0,
  dueAt: T0 + 48 * H, lastSuccessAt: T0 - 24 * H, lastTemplateId: 't1', lastError: null, errorCount: 0,
  contentVersion: V, policyVersion: POLICY.version, ...over,
})
export const wordWith = (e: Entry, f: () => FacetState = facet): WordState => ({
  entryId: e.id, batchId: e.batchId, introducedAt: T0 - 72 * H, revision: 1,
  facets: Object.fromEntries(e.requiredFacetIds.map((id) => [id, f()])),
})
export const user = (over: Partial<UserState> = {}): UserState => ({
  level: 'A1', opened: [1], corpusVersion: V, policyVersion: POLICY.version, gateRevision: 0, settings: DEFAULT_SETTINGS, ...over,
})
export const snapshotOf = (entries: Entry[], over: Partial<UserState> = {}): Snapshot => ({
  user: user(over), words: new Map(entries.map((e) => [e.id, wordWith(e)])),
})

let n = 0
export const attempt = (over: Partial<AttemptEvent> = {}): AttemptEvent => ({
  eventId: `e${++n}`, seq: n, entryId: 'de-a0', batchId: 1, facetId: 'article' as FacetId, templateId: 'article.choice', sessionId: 's1', deviceId: 'd1',
  outcome: 'correct', assistance: [], answer: 'die', observedAt: T0, contentVersion: V, policyVersion: POLICY.version, ...over,
})
