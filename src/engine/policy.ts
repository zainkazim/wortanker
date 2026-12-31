import type { Settings } from './types.ts'

const HOUR = 3_600_000
export const DAY = 24 * HOUR

/** Changing a learning rule needs a new version. */
export const POLICY = {
  version: 'word-v5',
  timezone: 'Europe/Berlin',
  minDelayMs: 20 * HOUR,
  reviewIntervalsMs: [4, 14, 45, 120, 180].map((d) => d * DAY),
  groupSize: 10,
  roundQuestions: 15,
  introducePerRound: 5,
  toughPerRound: 10,
  /** Known words in a round that also brings new ones. */
  roundWithNew: 10,
  /** More waiting questions than this, and the next round is reviews only. */
  catchUpAbove: 25,
  /** The day's goal. More is allowed. */
  newPerDay: 10,
  /** Share of a stage that must be learned before the next one opens. The rest keeps coming back. */
  stageShare: 0.8,
  /** Other questions between a mistake and its retry. */
  retryGap: 3,
  tonightMax: 12,
  idleMs: 90_000,
} as const

export const DEFAULT_SETTINGS: Settings = { sessionMinutes: 45, sound: true, reduceMotion: false }
