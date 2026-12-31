import * as fc from 'fast-check'
import { describe, expect, it } from 'vitest'
import { DAY, POLICY } from '../../src/engine/policy.ts'
import { displayStatus, reduceFacet } from '../../src/engine/reducer.ts'
import { berlinDate, eligibleAt, nextBerlinMidnight } from '../../src/engine/time.ts'
import type { Assistance, FacetState, Outcome } from '../../src/engine/types.ts'
import { attempt, H, T0, utc } from './fixtures.ts'

const first = () => reduceFacet(undefined, attempt(), T0)
const second = (over = {}) => attempt({ sessionId: 's2', templateId: 'article.typed', ...over })

describe('first and delayed pass', () => {
  it('AC03: an immediate repeat never certifies', () => {
    let s = first()
    expect(s.status).toBe('awaiting_delay')
    for (let i = 1; i <= 5; i++) s = reduceFacet(s, second(), T0 + i * 60_000)
    expect(s.status).toBe('awaiting_delay')
    expect(s.firstPass!.at).toBe(T0)
  })
  it('AC04: next Berlin day but under 20 h is not eligible', () => {
    const late = utc('2026-12-29T21:00:00Z') // 22:00 Berlin
    const s = reduceFacet(undefined, attempt(), late)
    const at = late + 12 * H
    expect(berlinDate(at)).not.toBe(berlinDate(late))
    expect(reduceFacet(s, second(), at).status).toBe('awaiting_delay')
  })
  it('AC04: 20 h or more on the same Berlin date is not eligible', () => {
    const early = utc('2026-12-28T23:05:00Z') // 00:05 Berlin
    const s = reduceFacet(undefined, attempt(), early)
    const at = early + 21 * H
    expect(berlinDate(at)).toBe(berlinDate(early))
    expect(reduceFacet(s, second(), at).status).toBe('awaiting_delay')
  })
  it('AC05: other session, date, 20 h, new prompt, unassisted -> certified and due in 4 days', () => {
    const at = T0 + 24 * H
    const s = reduceFacet(first(), second(), at)
    expect(s.status).toBe('certified')
    expect(s.dueAt).toBe(at + 4 * DAY)
  })
  it.each([
    ['same session', { sessionId: 's1' }],
    ['same prompt', { templateId: 'article.choice' }],
  ])('AC05: %s does not certify', (_, over) => {
    expect(reduceFacet(first(), second(over), T0 + 24 * H).status).toBe('awaiting_delay')
  })
  it('AC06: hint, dictionary or audio help is practice only', () => {
    for (const a of ['hint', 'dictionary', 'audio'] as Assistance[]) {
      expect(reduceFacet(undefined, attempt({ assistance: [a] }), T0).status).toBe('learning')
      expect(reduceFacet(first(), second({ assistance: [a] }), T0 + 24 * H).status).toBe('awaiting_delay')
    }
  })
  it('the tip is no mistake while learning, but a known word that needed it starts again', () => {
    expect(reduceFacet(undefined, attempt({ assistance: ['tip'] }), T0)).toMatchObject({ status: 'learning', errorCount: 0 })
    expect(reduceFacet(first(), second({ assistance: ['tip'] }), T0 + 24 * H)).toMatchObject({ status: 'needs_practice', firstPass: null, errorCount: 1 })
    const due = reduceFacet(first(), second(), T0 + 24 * H)
    expect(reduceFacet(due, attempt({ sessionId: 's3', assistance: ['tip'] }), T0 + 25 * H).status).toBe('certified')
    expect(reduceFacet(due, attempt({ sessionId: 's3', assistance: ['tip'] }), T0 + 5 * DAY).status).toBe('needs_practice')
  })
  it('AC06/AC07: a wrong or revealed delayed answer clears the chain and keeps history', () => {
    for (const over of [{ outcome: 'wrong' as Outcome }, { assistance: ['reveal'] as Assistance[] }]) {
      const s = reduceFacet(first(), second(over), T0 + 24 * H)
      expect(s).toMatchObject({ status: 'needs_practice', firstPass: null, lastSuccessAt: T0, errorCount: 1 })
      const repaired = reduceFacet(s, attempt({ sessionId: 's2' }), T0 + 25 * H)
      expect(repaired.status).toBe('awaiting_delay')
      expect(repaired.firstPass!.at).toBe(T0 + 25 * H)
    }
  })
  it('a near miss is practice only and does not reset', () => {
    expect(reduceFacet(first(), second({ outcome: 'near_miss' }), T0 + 24 * H)).toMatchObject({ status: 'awaiting_delay', errorCount: 0 })
  })
})

describe('reviews', () => {
  it('advances 4, 14, 45, 120, 180, 180 days', () => {
    let s = reduceFacet(first(), second(), T0 + 24 * H)
    let at = T0 + 24 * H
    const gaps: number[] = []
    for (let i = 0; i < 6; i++) {
      gaps.push((s.dueAt! - at) / DAY)
      at = s.dueAt!
      expect(displayStatus(s, at - 1)).toBe('certified')
      expect(displayStatus(s, at)).toBe('review_due')
      s = reduceFacet(s, attempt({ sessionId: `r${i}` }), at)
    }
    expect(gaps).toEqual([4, 14, 45, 120, 180, 180])
  })
  it('early practice does not move the due date; a failed due review resets', () => {
    const s = reduceFacet(first(), second(), T0 + 24 * H)
    expect(reduceFacet(s, attempt(), T0 + 30 * H).dueAt).toBe(s.dueAt)
    expect(reduceFacet(s, attempt({ outcome: 'wrong' }), T0 + 30 * H)).toMatchObject({ status: 'certified', errorCount: 1 })
    expect(reduceFacet(s, attempt({ outcome: 'wrong' }), s.dueAt!)).toMatchObject({ status: 'needs_practice', reviewStep: 0, dueAt: null })
  })
})

describe('AC13: Berlin dates across clock changes', () => {
  it('finds midnight on 23 h and 25 h days', () => {
    expect(nextBerlinMidnight(utc('2026-03-29T08:00:00Z'))).toBe(utc('2026-03-29T22:00:00Z'))
    expect(nextBerlinMidnight(utc('2026-10-25T08:00:00Z'))).toBe(utc('2026-10-25T23:00:00Z'))
  })
  it('on the 25 h day, 20 h after 00:05 is still the same date', () => {
    const at = utc('2026-10-24T22:05:00Z')
    expect(eligibleAt(at)).toBe(utc('2026-10-25T23:00:00Z'))
  })
})

describe('properties', () => {
  const step = fc.record({
    gapH: fc.integer({ min: 0, max: 60 }), session: fc.integer({ min: 0, max: 3 }), typed: fc.boolean(),
    outcome: fc.constantFrom<Outcome>('correct', 'near_miss', 'wrong'),
    assistance: fc.constantFrom<Assistance[]>([], ['hint'], ['tip'], ['reveal'], ['dictionary']),
  })
  it('certification always has two qualifying, unassisted passes behind it', () => {
    fc.assert(fc.property(fc.array(step, { maxLength: 30 }), (steps) => {
      let s: FacetState | undefined
      let now = T0
      let chain: { at: number; session: number; typed: boolean } | null = null
      for (const x of steps) {
        now += x.gapH * H
        const before = s
        const e = attempt({ sessionId: `s${x.session}`, templateId: x.typed ? 'article.typed' : 'article.choice', outcome: x.outcome, assistance: x.assistance })
        s = reduceFacet(before, e, now)
        expect(reduceFacet(before, e, now)).toEqual(s) // deterministic
        const clean = x.outcome === 'correct' && x.assistance.length === 0
        if (s.status === 'certified' && before?.status !== 'certified') {
          expect(clean).toBe(true)
          expect(chain).not.toBeNull()
          expect(now - chain!.at).toBeGreaterThanOrEqual(POLICY.minDelayMs)
          expect(berlinDate(now)).not.toBe(berlinDate(chain!.at))
          expect(x.session).not.toBe(chain!.session)
          expect(x.typed).not.toBe(chain!.typed)
        }
        if (s.status === 'needs_practice') chain = null
        if (s.status === 'awaiting_delay' && before?.status !== 'awaiting_delay') chain = { at: now, session: x.session, typed: x.typed }
      }
    }), { numRuns: 500 })
  })
})
