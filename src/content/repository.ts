import { cleanEnglish, searchKeys } from '../engine/normalise.ts'
import { bandOf, type Band } from '../engine/levels.ts'
import type { Corpus, Entry, Level, Manifest, PartOfSpeech } from '../engine/types.ts'
import { unpack, type Packed } from './pack.ts'

export async function loadCorpus(root = '/', fetcher: typeof fetch = fetch): Promise<Corpus> {
  const get = async <T,>(path: string): Promise<T> => {
    // A phone connection can stall without an error. Then a second request usually gets through.
    const res = await fetcher(path, { signal: AbortSignal.timeout(20_000) }).catch(() => fetcher(path))
    if (!res.ok) throw new Error(`Could not load the word list (${res.status}).`)
    return res.json() as Promise<T>
  }
  const { corpusVersion } = await get<{ corpusVersion: string }>(`${root}content/current.json`)
  const base = `${root}content/${corpusVersion}`
  const manifest = await get<Manifest>(`${base}/manifest.json`)
  const names = [...new Set(manifest.batches.map((b) => b.file))]
  const files = await Promise.all(names.map((f) => get<Packed | Entry[]>(`${base}/${f}`)))
  return { manifest, entries: new Map(files.flatMap(unpack).map((e) => [e.id, e])) }
}

export interface Filters { pos?: PartOfSpeech; level?: Level; band?: Band }
interface Indexed { entry: Entry; de: string[]; en: string[] }

const german = new Intl.Collator('de') // far quicker than localeCompare for thousands of words

/** In-memory index; built once per word list, at the first search, so it does not hold up the start. */
export function createSearch(entries: Iterable<Entry>) {
  let index: Indexed[] | null = null
  const build = () => [...entries].filter((e) => e.partOfSpeech !== 'grammar').map((entry): Indexed => ({
    entry,
    de: [entry.headword, entry.forms.plural, entry.forms.participle, entry.forms.presentEr].filter((x): x is string => !!x).flatMap(searchKeys),
    en: entry.senses.flatMap((s) => s.meaningEn.split(/[;,]/)).concat(entry.assessment.acceptedEn).map(cleanEnglish),
  })).sort((a, b) => german.compare(a.entry.headword, b.entry.headword))

  return (query: string, filters: Filters = {}): Entry[] => {
    index ??= build()
    const keys = searchKeys(query.replace(/^(der|die|das)\s+/i, ''))
    const en = cleanEnglish(query)
    const scored: { entry: Entry; score: number }[] = []
    for (const i of index) {
      if (filters.pos && i.entry.partOfSpeech !== filters.pos) continue
      if (filters.band && bandOf(i.entry.difficulty.points) !== filters.band) continue
      if (filters.level && i.entry.level !== filters.level) continue
      if (!en) { scored.push({ entry: i.entry, score: 0 }); continue }
      const rank = (values: string[], q: string) =>
        values.includes(q) ? 0 : values.some((v) => v.startsWith(q)) ? 1 : values.some((v) => v.includes(q)) ? 2 : 9
      const score = Math.min(...keys.map((k) => rank(i.de, k)), rank(i.en, en) + 0.5)
      if (score < 9) scored.push({ entry: i.entry, score })
    }
    return scored.sort((a, b) => a.score - b.score).map((s) => s.entry) // stable: ties stay alphabetical
  }
}
