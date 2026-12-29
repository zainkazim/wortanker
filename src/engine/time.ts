import { POLICY } from './policy.ts'

const keyFormat = new Intl.DateTimeFormat('en-CA', {
  timeZone: POLICY.timezone, year: 'numeric', month: '2-digit', day: '2-digit',
})

/** Calendar date in Berlin, as YYYY-MM-DD. */
export const berlinDate = (ms: number): string => keyFormat.format(ms)

/** First instant of the next Berlin calendar date. */
export function nextBerlinMidnight(ms: number): number {
  const today = berlinDate(ms)
  let lo = ms
  let hi = ms + 26 * 3_600_000 // a day is at most 25 h
  while (hi - lo > 1) {
    const mid = Math.floor((lo + hi) / 2)
    if (berlinDate(mid) === today) lo = mid
    else hi = mid
  }
  return hi
}

/** Earliest instant when a second pass can certify. */
export const eligibleAt = (firstPassAt: number): number =>
  Math.max(firstPassAt + POLICY.minDelayMs, nextBerlinMidnight(firstPassAt))
