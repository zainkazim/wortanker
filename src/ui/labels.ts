import type { WordDisplay } from '../engine/progress.ts'
import type { FacetDisplay, FacetId, TonightReason } from '../engine/types.ts'

export const FACET_LABEL: Record<FacetId, string> = {
  headword: 'German word', meaning: 'Meaning', article: 'Article', plural: 'Plural', present_du: 'du form', present_er: 'er form',
  participle: 'Participle', auxiliary: 'haben / sein', preteritum: 'Simple past', comparative: 'Comparative', superlative: 'Superlative', usage: 'Grammar in use', context: 'Word in a sentence',
  rule_1: 'Rule 1', rule_2: 'Rule 2', rule_3: 'Rule 3', rule_4: 'Rule 4',
}
/** Icon and text together: colour is never the only signal. */
export const STATUS: Record<FacetDisplay | WordDisplay, { label: string; icon: string }> = {
  not_started: { label: 'Not started', icon: '○' },
  not_introduced: { label: 'Not studied', icon: '○' },
  learning: { label: 'Learning', icon: '◔' },
  needs_practice: { label: 'Needs practice', icon: '✕' },
  awaiting_delay: { label: 'Right once, asked again later', icon: '◷' },
  certified: { label: 'Finished', icon: '✓' },
  review_due: { label: 'Review due', icon: '!' },
  suspended: { label: 'Being corrected', icon: '⚠' },
}
export const TONIGHT_LABEL: Record<TonightReason, string> = {
  missed_today: 'Missed today', repeated_form_error: 'Repeated form mistake', review_due: 'Review due', new_today: 'New today', older_word: 'Older word',
}
export const POS_LABEL: Record<string, string> = {
  noun: 'Noun', verb: 'Verb', adjective: 'Adjective', adverb: 'Adverb', preposition: 'Preposition', conjunction: 'Conjunction', pronoun: 'Pronoun', other: 'Other', grammar: 'Grammar lesson',
}

const dayTime = new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Berlin', weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })
const dayOnly = new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Berlin', weekday: 'short', day: 'numeric', month: 'short' })
export const formatDateTime = (ms: number) => dayTime.format(ms)
export const formatDate = (ms: number) => dayOnly.format(ms)
export const minutes = (ms: number) => Math.floor(ms / 60_000)
export const plural = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`
