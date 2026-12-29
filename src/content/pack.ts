import type { Entry } from '../engine/types.ts'

/** Parts that many words share. Each different one is stored once, which halves the file and the memory it needs. */
const SHARED = ['explanation', 'difficulty', 'review'] as const
export interface Packed { shared: unknown[]; entries: Record<string, unknown>[] }

export function pack(entries: Entry[]): Packed {
  const shared: unknown[] = []
  const seen = new Map<string, number>()
  const ref = (x: unknown) => {
    const key = JSON.stringify(x)
    if (!seen.has(key)) { seen.set(key, shared.length); shared.push(x) }
    return seen.get(key)!
  }
  return { entries: entries.map((e) => ({ ...e, sources: e.sources.map(ref), ...Object.fromEntries(SHARED.map((k) => [k, ref(e[k])])) })), shared }
}

/** Also reads a plain list. */
export function unpack(file: Packed | Entry[]): Entry[] {
  if (Array.isArray(file)) return file
  const { shared, entries } = file
  for (const e of entries) {
    e.sources = (e.sources as number[]).map((i) => shared[i])
    for (const k of SHARED) e[k] = shared[e[k] as number]
  }
  return entries as unknown as Entry[]
}
