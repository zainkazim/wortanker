/** Content tool: build | validate [--release] | factcheck | review-sheet | import-review <file.csv> */
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { allItems, type FactRecord, type ReviewRecord } from '../content/expand.ts'
import { CONTENT } from '../content/config.ts'
import { POLICY } from '../src/engine/policy.ts'
import type { Manifest } from '../src/engine/types.ts'
import { createHash } from 'node:crypto'
import { pack } from '../src/content/pack.ts'
import { factCheck } from './factcheck.ts'
import { parseCsv, toCsv } from './csv.ts'
import { validateEntries } from './validate.ts'

const read = <T,>(f: string): Record<string, T> => (existsSync(f) ? JSON.parse(readFileSync(f, 'utf8')) : {})
const save = (f: string, data: unknown) => writeFileSync(f, JSON.stringify(data, null, 2) + '\n')
const REVIEWS = 'content/reviews.json'
const FACTS = 'content/factcheck.json'
const SHEET = 'content/review-sheet.csv'

const items = allItems()
const load = () => {
  const reviews = read<ReviewRecord>(REVIEWS)
  const facts = read<FactRecord>(FACTS)
  return items.map((i) => i.entry(reviews[i.id], facts[i.id]))
}

const [cmd, arg] = process.argv.slice(2)
switch (cmd) {
  case 'build': {
    const entries = load()
    const dir = `public/content/${CONTENT.corpusVersion}`
    rmSync('public/content', { recursive: true, force: true }) // generated folder only
    mkdirSync(dir, { recursive: true })
    const batchIds = [...new Set(entries.map((e) => e.batchId))]
    const words = JSON.stringify(pack(entries))
    // The name changes with the text, so a browser can keep the file for good and download it once.
    const file = `words-${createHash('sha256').update(words).digest('hex').slice(0, 10)}.json`
    const manifest: Manifest = {
      corpusVersion: CONTENT.corpusVersion, policyVersion: POLICY.version, status: CONTENT.status,
      plannedEntries: CONTENT.plannedEntries, plannedBatches: CONTENT.plannedBatches, levels: CONTENT.levels,
      batches: batchIds.map((id) => {
        const list = entries.filter((e) => e.batchId === id)
        return { id, title: CONTENT.titles[id] ?? `Batch ${id}`, file, entryIds: list.map((e) => e.id) }
      }),
      history: CONTENT.history, changes: CONTENT.changes,
    }
    // One file for all stages: many small downloads mean one stalled connection keeps the app from opening.
    writeFileSync(`${dir}/${file}`, words)
    writeFileSync(`${dir}/manifest.json`, JSON.stringify(manifest))
    writeFileSync('public/content/current.json', JSON.stringify({ corpusVersion: CONTENT.corpusVersion }))
    console.log(`Built ${entries.length} entries in ${batchIds.length} batch(es), version ${CONTENT.corpusVersion}.`)
    break
  }
  case 'validate': {
    const release = arg === '--release'
    const problems = validateEntries(load(), release)
    for (const p of problems.slice(0, 40)) console.error(p)
    if (problems.length > 40) console.error(`… and ${problems.length - 40} more`)
    console.log(problems.length ? `${problems.length} problem(s).` : `Content is valid${release ? ' for release' : ' (draft)'}.`)
    process.exitCode = problems.length ? 1 : 0
    break
  }
  case 'factcheck': {
    const facts = await factCheck(items.flatMap((i) => (i.row ? [{ id: i.id, row: i.row, hash: i.hash }] : [])), read<FactRecord>(FACTS), (f) => save(FACTS, f))
    save(FACTS, facts)
    const compared = Object.values(facts).filter((f) => f.compared > 0).length
    const bad = Object.entries(facts).filter(([, f]) => f.mismatches.length)
    for (const [id, f] of bad) console.error(`${id}: ${f.mismatches.join('; ')}`)
    console.log(`${compared} compared, ${bad.length} with differences, ${Object.keys(facts).length - compared} without a forms table (reviewer must source them).`)
    process.exitCode = bad.length ? 1 : 0
    break
  }
  case 'review-sheet': {
    const head = ['id', 'word', 'level', 'type', 'forms', 'meaning', 'english_prompt', 'accepted_english', 'wrong_choices', 'gap', 'gap_answers', 'example', 'example_en', 'rule', 'usage', 'hash', 'status', 'reviewer', 'date', 'fact_source_url', 'comment']
    const body = load().map((e, i) => [
      e.id, e.headword, e.level, e.partOfSpeech, Object.entries(e.forms).filter(([, v]) => v !== null && v !== false).map(([k, v]) => `${k}: ${v}`).join(', '),
      e.senses[0]!.meaningEn, e.assessment.clueEn, e.assessment.acceptedEn.join(' | '), e.assessment.distractorsEn.join(' | '),
      `${e.assessment.cloze.de} (${e.assessment.cloze.en})`, e.assessment.cloze.accepted.join(' | '), e.senses[0]!.exampleDe, e.senses[0]!.exampleEn,
      `${e.explanation.summaryEn} ${e.explanation.scope} ${e.explanation.exceptions}`,
      (e.lesson?.tests.flat() ?? e.assessment.usage ?? []).map((u) => `${u.de} = ${u.accepted.join(' | ')}`).join(' // '),
      items[i]!.hash, e.review.status === 'pending' ? '' : e.review.status, e.review.reviewer ?? '', e.review.reviewedAt ?? '', e.sources.find((s) => s.role === 'fact_verification')?.url ?? '', '',
    ])
    writeFileSync(SHEET, '\ufeff' + toCsv([head, ...body]))
    console.log(`Wrote ${SHEET}. The reviewer fills in status (approved/rejected), reviewer, date (YYYY-MM-DD) and comment.`)
    break
  }
  case 'import-review': {
    const [head, ...body] = parseCsv(readFileSync(arg ?? SHEET, 'utf8').replace(/^\ufeff/, ''))
    const reviews = read<ReviewRecord>(REVIEWS)
    const current = new Map(items.map((i) => [i.id, i.hash]))
    let ok = 0
    const skipped: string[] = []
    for (const line of body) {
      const r = Object.fromEntries(head!.map((h, i) => [h, (line[i] ?? '').trim()])) as Record<string, string>
      if (!r.status) continue
      if (!['approved', 'rejected'].includes(r.status) || !r.reviewer || !/^\d{4}-\d{2}-\d{2}$/.test(r.date ?? '')) { skipped.push(`${r.id}: needs status, reviewer and date`); continue }
      if (current.get(r.id!) !== r.hash) { skipped.push(`${r.id}: the entry changed after this sheet was made`); continue }
      const factSource = /^https:\/\//.test(r.fact_source_url ?? '') ? r.fact_source_url! : ''
      if (r.status === 'approved' && !factSource) { skipped.push(`${r.id}: approval needs a fact source URL`); continue }
      reviews[r.id!] = { hash: r.hash!, status: r.status as 'approved', reviewer: r.reviewer, reviewedAt: r.date!, comment: r.comment ?? '', factSource }
      ok++
    }
    save(REVIEWS, reviews)
    skipped.forEach((s) => console.error(s))
    console.log(`${ok} decision(s) imported, ${skipped.length} skipped.`)
    process.exitCode = skipped.length ? 1 : 0
    break
  }
  default:
    console.error('Usage: node scripts/content.ts build | validate [--release] | factcheck | review-sheet | import-review <file.csv>')
    process.exitCode = 2
}
