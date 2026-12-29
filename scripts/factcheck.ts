/** Compares our forms with the tables in German Wiktionary. Only facts are compared; no text is copied. */
import type { FactRecord } from '../content/expand.ts'
import type { Row } from '../content/batch-01.ts'

type Table = Record<string, string>

/** Reads "{{Deutsch … Übersicht | key=value }}" tables. */
export function parseTables(wikitext: string): Table[] {
  return [...wikitext.matchAll(/\{\{Deutsch (?:Substantiv|Verb|Adjektiv|Adverb|Pronomen)[^|}]*Übersicht[^|}]*([\s\S]*?)\n\}\}/g)].map((m) => {
    const t: Table = {}
    for (const line of m[1]!.split('\n')) {
      const kv = line.match(/^\|\s*([^=]+?)\s*=\s*(.*?)\s*$/)
      if (kv) t[kv[1]!] = kv[2]!.replace(/<[^>]*>.*$/, '').trim()
    }
    return t
  })
}

const values = (t: Table, key: string) =>
  Object.entries(t).filter(([k]) => k === key || new RegExp(`^${key.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}[ *]?\\d*\\**$`).test(k)).map(([, v]) => v).filter(Boolean)

const page = (row: Row) => row.de.replace(/^sich /, '')
const wanted = (row: Row) => {
  const f = row.forms
  const bare = (s?: string | null) => s?.replace(' sich', '')
  const want: [label: string, key: string, value: string | null | undefined][] =
    row.pos === 'noun' ? [
      ['article', 'Genus', f.article ? { der: 'm', die: 'f', das: 'n' }[f.article] : null],
      ['plural', 'Nominativ Plural', f.pluralApplicability === 'plural_only' ? row.de : f.plural],
    ] : row.pos === 'verb' ? [
      ['du', 'Präsens_du', f.presentDu], ['er', 'Präsens_er, sie, es', bare(f.presentEr)], ['past', 'Präteritum_ich', bare(f.preteritum)],
      ['participle', 'Partizip II', f.participle], ['auxiliary', 'Hilfsverb', f.auxiliary],
    ] : row.pos === 'adjective' ? [['comparative', 'Komparativ', f.comparative], ['superlative', 'Superlativ', f.superlative]] : []
  return want.filter(([, , v]) => v)
}

export function compare(row: Row, tables: Table[]): string[] {
  const checks = wanted(row)
  if (checks.length === 0) return []
  if (tables.length === 0) return ['no forms table found']
  // A page can describe several words; the best-matching table is the relevant one.
  const results = tables.map((t) => checks.flatMap(([label, key, v]) => {
    const found = values(t, key)
    return found.some((x) => x.replace(/^(?:die|am) /, '') === v) ? [] : [`${label}: ours "${v}", source "${found.join(', ') || '—'}"`]
  }))
  return results.sort((a, b) => a.length - b.length)[0]!
}

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms))

/** Asks for 50 pages at a time with a pause between, and waits when the site says so. Words confirmed earlier are kept. */
export async function factCheck(all: { id: string; row: Row; hash: string }[], known: Record<string, FactRecord>, progress: (facts: Record<string, FactRecord>) => void): Promise<Record<string, FactRecord>> {
  const kept = all.filter((x) => known[x.id]?.hash === x.hash && known[x.id]!.mismatches.length === 0)
  const out: Record<string, FactRecord> = Object.fromEntries(kept.map((x) => [x.id, known[x.id]!]))
  const items = all.filter((x) => !out[x.id])
  const checkedAt = new Date().toISOString().slice(0, 10)
  for (let i = 0; i < items.length; i += 50) {
    const part = items.slice(i, i + 50)
    const params = new URLSearchParams({
      action: 'query', prop: 'revisions', rvprop: 'ids|content', rvslots: 'main', format: 'json', formatversion: '2', titles: part.map((x) => page(x.row)).join('|'),
    })
    let res: Response
    for (let attempt = 1; ; attempt++) {
      try {
        res = await fetch('https://de.wiktionary.org/w/api.php', { method: 'POST', body: params, headers: { 'User-Agent': 'vocabulary-factcheck/1.0' }, signal: AbortSignal.timeout(90_000) })
      } catch (e) {
        if (attempt === 6) throw e
        await sleep(10_000)
        continue
      }
      if (res.status !== 429 || attempt === 6) break
      await sleep(Math.max(Number(res.headers.get('retry-after')) || 0, 20 * attempt) * 1000)
    }
    if (!res.ok) throw new Error(`Wiktionary answered ${res.status}`)
    const data = await res.json() as { query: { pages: { title: string; revisions?: { revid: number; slots: { main: { content: string } } }[] }[] } }
    const pages = new Map(data.query.pages.map((p) => [p.title, p.revisions?.[0]]))
    for (const { id, row, hash } of part) {
      const rev = pages.get(page(row))
      out[id] = { hash, checkedAt, compared: wanted(row).length, revision: rev?.revid ?? 0, mismatches: rev ? compare(row, parseTables(rev.slots.main.content)) : ['page not found'] }
    }
    progress(out)
    if (i + 50 < items.length) await sleep(4000)
  }
  return out
}
