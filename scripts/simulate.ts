/** Plays the real rules with a made-up learner and prints how long a stage takes. Usage: node scripts/simulate.ts [share right, default 0.85] */
import { allItems } from '../content/expand.ts'
import { getGateState } from '../src/engine/gate.ts'
import { DAY, DEFAULT_SETTINGS } from '../src/engine/policy.ts'
import { comesBack, countOutstanding, planRound, requeue } from '../src/engine/planner.ts'
import { countLevels } from '../src/engine/progress.ts'
import { reduceFacet } from '../src/engine/reducer.ts'
import type { AttemptEvent, Corpus, Snapshot } from '../src/engine/types.ts'

const right = Number(process.argv[2] ?? 0.85)
const list = allItems().map((i) => i.entry())
const batches = [...Map.groupBy(list, (e) => e.batchId)].map(([id, es]) => ({ id, title: '', file: '', entryIds: es.map((e) => e.id) }))
const corpus: Corpus = {
  entries: new Map(list.map((e) => [e.id, e])),
  manifest: { corpusVersion: 'x', policyVersion: '', status: 'draft', plannedEntries: 4000, plannedBatches: 40, levels: [{ level: 'A1', name: '', first: 1, last: 40 }], batches, history: [], changes: [] },
}
for (const newPerDay of [5, 10, 15]) {
  let seed = 7
  const chance = () => (seed = (seed * 16807) % 2147483647) / 2147483647
  const snap: Snapshot = { user: { level: 'A1', opened: [1], corpusVersion: 'x', policyVersion: '', gateRevision: 0, settings: DEFAULT_SETTINGS }, words: new Map() }
  const perDay: number[] = [], opened: number[] = []
  let words = 0, grammar = 0, repeats = 0
  for (let day = 0; day < 180; day++) {
    let now = Date.parse('2027-01-04T08:00:00Z') + day * DAY, asked = 0, met = 0
    const per = new Map<string, number>()
    for (let round = 0; round < 12; round++) {
      let queue = planRound(snap, corpus, now)
      if (met >= newPerDay) queue = queue.slice(0, Math.max(0, queue.findIndex((i) => i.kind === 'introduce') < 0 ? queue.length : queue.findIndex((i) => i.kind === 'introduce')))
      if (queue.length === 0) break
      while (queue.length > 0) {
        const item = queue.shift()!
        now += 8000
        const e = corpus.entries.get(item.entryId)!
        if (item.kind === 'introduce') { if (!e.lesson) met++; snap.words.set(e.id, { entryId: e.id, batchId: e.batchId, introducedAt: now, facets: {}, revision: 0 }); continue }
        const ok = chance() < right, w = snap.words.get(e.id)!
        w.facets[item.facetId] = reduceFacet(w.facets[item.facetId], { facetId: item.facetId, templateId: item.templateId, sessionId: `d${day}`, outcome: ok ? 'correct' : 'wrong', assistance: [], answer: '' } as unknown as AttemptEvent, now)
        asked++
        if (!['headword', 'meaning', 'context'].includes(item.facetId)) grammar++; else words++
        if (day > 0 && item.reason !== 'new' && !item.retry) per.set(e.id, (per.get(e.id) ?? 0) + 1)
        if (!ok && comesBack(item, [])) queue = requeue(queue, item)
      }
    }
    repeats = Math.max(repeats, ...per.values(), 0)
    perDay.push(asked)
    const gate = getGateState(snap, corpus, 0)
    if (gate.kind === 'unlockable') { snap.user.opened.push(gate.nextBatch); opened.push(day + 1) }
  }
  const mean = (a: number[]) => Math.round(a.reduce((x, y) => x + y, 0) / a.length)
  const at = Date.parse('2027-01-04T20:00:00Z') + 179 * DAY
  console.log(`${newPerDay} new words a day: stages open on day ${opened.slice(0, 4).join(', ')} … | questions a day: week 1 ${mean(perDay.slice(0, 7))}, month 1 ${mean(perDay.slice(0, 30))}, month 6 ${mean(perDay.slice(150))} | after 180 days ${countLevels(snap, corpus, at)[0]!.finished} finished of ${snap.words.size} met, waiting ${countOutstanding(snap, corpus, at)} | forms and rules ${Math.round(grammar / (grammar + words) * 100)}% | most questions about one known word in a day ${repeats}`)
}
