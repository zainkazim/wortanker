export const FACET_IDS = [
  'headword', 'meaning', 'context', 'article', 'plural', 'present_du', 'present_er',
  'participle', 'auxiliary', 'preteritum', 'comparative', 'superlative', 'usage',
  'rule_1', 'rule_2', 'rule_3', 'rule_4',
] as const
export type FacetId = (typeof FACET_IDS)[number]

export type PartOfSpeech = 'noun' | 'verb' | 'adjective' | 'adverb' | 'preposition' | 'conjunction' | 'pronoun' | 'other' | 'grammar'
export type Level = 'A1' | 'A2' | 'B1' | 'B2'
export type PublicationStatus = 'draft' | 'reviewed' | 'published' | 'suspended'

export interface Sense { id: string; meaningEn: string; exampleDe: string; exampleEn: string }
export interface Forms {
  article?: 'der' | 'die' | 'das' | null
  plural?: string | null
  pluralApplicability?: 'ordinary' | 'none' | 'plural_only' | 'sense_dependent'
  presentDu?: string | null
  presentEr?: string | null
  participle?: string | null
  auxiliary?: 'haben' | 'sein' | 'both' | null
  /** ich/er form */
  preteritum?: string | null
  separable?: boolean
  reflexive?: boolean
  comparative?: string | null
  /** without "am" */
  superlative?: string | null
  governs?: 'accusative' | 'dative' | 'two_way' | 'genitive' | null
}
export interface Cloze { de: string; en: string; accepted: string[] }
export interface Assessment {
  /** English prompt; must single out this word among synonyms. */
  clueEn: string
  acceptedDe: string[]
  acceptedEn: string[]
  distractorsEn: string[]
  /** Wrong German words for the sentence choice. */
  distractorsDe: string[]
  /** The gap takes the headword in dictionary form. */
  cloze: Cloze
  acceptedForms?: Partial<Record<FacetId, string[]>>
  usage?: Cloze[]
}
/** Grammar lesson. Four things to get right, each with two sentences. */
export interface Lesson { points: string[]; examples: [de: string, en: string][]; tests: [Cloze, Cloze][] }
export interface Source {
  id: string; title: string; url: string; locator?: string
  role: 'fact_verification' | 'rule_justification' | 'licensed_text' | 'audio' | 'reference_only'
  permissionStatus: 'reference_only' | 'original' | 'licensed_verified' | 'pending'
  license?: string | null; attribution?: string | null
}
export interface Entry {
  id: string
  headword: string
  partOfSpeech: PartOfSpeech
  level: Level
  order: number
  batchId: number
  publicationStatus: PublicationStatus
  senses: Sense[]
  forms: Forms
  requiredFacetIds: FacetId[]
  /** 1 (easy) to 10 (hard), with the reasons. */
  difficulty: { points: number; reasons: string[] }
  lesson?: Lesson
  explanation: { summaryEn: string; scope: string; exceptions: string }
  assessment: Assessment
  sources: Source[]
  review: { status: 'pending' | 'approved' | 'rejected'; reviewer: string | null; reviewedAt: string | null }
}

export interface BatchInfo { id: number; title: string; file: string; entryIds: string[] }
/** `fromVersion` is the last version that had the defect. */
export interface ContentChange { fromVersion: string; entryId: string; facetIds: FacetId[]; reason: string }
export interface Manifest {
  corpusVersion: string
  policyVersion: string
  status: 'draft' | 'published'
  plannedEntries: number
  plannedBatches: number
  levels: { level: Level; name: string; first: number; last: number }[]
  batches: BatchInfo[]
  /** Every released version, oldest first. */
  history: string[]
  changes: ContentChange[]
}
export interface Corpus { manifest: Manifest; entries: Map<string, Entry> }

export type FacetStatus = 'learning' | 'needs_practice' | 'awaiting_delay' | 'certified'
export type FacetDisplay = 'not_started' | FacetStatus | 'review_due'

export interface FacetState {
  status: FacetStatus
  firstPass: { at: number; sessionId: string; templateId: string } | null
  certifiedAt: number | null
  /** Index of the interval that produced dueAt. */
  reviewStep: number
  dueAt: number | null
  lastSuccessAt: number | null
  lastTemplateId: string | null
  lastError: { at: number; answer: string; kind: 'wrong' | 'revealed' | 'content_changed' } | null
  errorCount: number
  contentVersion: string
  policyVersion: string
}
export interface WordState {
  entryId: string
  batchId: number
  introducedAt: number
  facets: Partial<Record<FacetId, FacetState>>
  revision: number
}

/** `tip` shows the answer before the learner writes it. `reveal` is only in results from before the tip existed. */
export type Assistance = 'hint' | 'tip' | 'reveal' | 'dictionary' | 'audio'
export type Outcome = 'correct' | 'near_miss' | 'wrong'

export interface AttemptEvent {
  eventId: string
  /** Order on this device. */
  seq: number
  entryId: string
  batchId: number
  facetId: FacetId
  templateId: string
  sessionId: string
  deviceId: string
  outcome: Outcome
  assistance: Assistance[]
  answer: string
  observedAt: number
  contentVersion: string
  policyVersion: string
}
export interface ConfirmedAttempt extends AttemptEvent { confirmedAt: number }

export interface Settings { sessionMinutes: number; sound: boolean; reduceMotion: boolean }
export interface UserState {
  /** Null until the learner has chosen where to start. */
  level: Level | null
  /** Every batch opened so far, in order. Never shrinks. */
  opened: number[]
  corpusVersion: string
  policyVersion: string
  gateRevision: number
  settings: Settings
  /** Words the learner marked as tough. The one practised longest ago comes first. */
  tough?: string[]
}
export interface Snapshot { user: UserState; words: Map<string, WordState> }

export interface GateReceipt {
  id: string; corpusVersion: string; policyVersion: string
  previousBatch: number; nextBatch: number; revision: number; evaluatedAt: number
}
export interface SessionRecord {
  id: string; startedAt: number; endedAt: number | null; activeMs: number; answered: number; correct: number
}
export interface TonightItem { entryId: string; facetIds: FacetId[]; reason: TonightReason }
export type TonightReason = 'missed_today' | 'repeated_form_error' | 'review_due' | 'new_today' | 'older_word'
export interface TonightSet { dateKey: string; version: number; createdAt: number; items: TonightItem[]; hadMainSession: boolean }
export interface ContentReport {
  id: string; entryId: string; facetId: FacetId | null; templateId: string | null
  contentVersion: string; reason: string; createdAt: number
}
