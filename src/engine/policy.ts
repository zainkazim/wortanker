import type { Settings } from './types.ts'

const HOUR = 3_600_000
export const DAY = 24 * HOUR

/** Proposed defaults from the handoff. Changing a learning rule needs a new version. */
export const POLICY = {
  version: 'gate-v3-proposed',
  timezone: 'Europe/Berlin',
  minDelayMs: 20 * HOUR,
  reviewIntervalsMs: [3, 7, 14, 30, 30].map((d) => d * DAY),
  groupSize: 10,
  roundQuestions: 20,
  /** Share of a round for grammar while word questions are also waiting. */
  grammarShare: 0.4,
  introducePerRound: 5,
  /** Other questions between a mistake and its retry. */
  retryGap: 3,
  tonightMax: 12,
  idleMs: 90_000,
} as const

export const DEFAULT_SETTINGS: Settings = { sessionMinutes: 45, sound: true, reduceMotion: false }
