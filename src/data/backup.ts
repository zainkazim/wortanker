import { FACET_IDS, type Corpus } from '../engine/types.ts'
import type { ExportData } from './store.ts'

export class BackupError extends Error {}
const isObject = (x: unknown): x is Record<string, unknown> => typeof x === 'object' && x !== null && !Array.isArray(x)
const STATUSES = ['learning', 'needs_practice', 'awaiting_delay', 'certified']

/** Reads a backup file and refuses anything that could leave broken results behind. */
export function parseBackup(text: string, corpus: Corpus): ExportData {
  let d: unknown
  if (text.length > 50_000_000) throw new BackupError('This file is too large to be a Wortanker backup.')
  try { d = JSON.parse(text.replace(/^\ufeff/, '')) } catch { throw new BackupError('This is not a Wortanker backup file.') }
  if (!isObject(d) || d.format !== 'wortanker-export') throw new BackupError('This is not a Wortanker backup file.')
  if (d.formatVersion !== 1) throw new BackupError('This backup was made by a newer version. Update the app first.')
  if (!corpus.manifest.history.includes(String(d.corpusVersion))) throw new BackupError('This backup uses a newer word list. Update the app first.')
  const keyed: [string, string][] = [['words', 'entryId'], ['attempts', 'eventId'], ['sessions', 'id'], ['tonight', 'dateKey'], ['gates', 'id'], ['reports', 'id']]
  const damaged = () => new BackupError('This backup is damaged.')
  if (!isObject(d.user) || !isObject(d.user.settings) || typeof d.user.gateRevision !== 'number' || d.user.corpusVersion !== d.corpusVersion) throw damaged()
  if (!Array.isArray(d.user.opened) && typeof d.user.introducedThrough !== 'number') throw damaged()
  if (d.user.tough !== undefined && !(Array.isArray(d.user.tough) && d.user.tough.every((id) => typeof id === 'string'))) throw damaged()
  for (const [list, key] of keyed) {
    const rows = d[list]
    if (!Array.isArray(rows) || !rows.every((r) => isObject(r) && typeof r[key] === 'string')) throw damaged()
  }
  for (const w of d.words as Record<string, unknown>[]) {
    if (!isObject(w.facets) || typeof w.batchId !== 'number' || typeof w.introducedAt !== 'number') throw damaged()
    for (const [f, s] of Object.entries(w.facets)) {
      if (!(FACET_IDS as readonly string[]).includes(f) || !isObject(s) || !STATUSES.includes(String(s.status)) || typeof s.errorCount !== 'number') throw damaged()
      if (s.status === 'awaiting_delay' && !(isObject(s.firstPass) && typeof s.firstPass.at === 'number')) throw damaged()
      if (s.status === 'certified' && typeof s.dueAt !== 'number') throw damaged()
    }
  }
  if (!(d.reports as Record<string, unknown>[]).every((r) => typeof r.entryId === 'string' && typeof r.reason === 'string' && typeof r.createdAt === 'number' && Number.isFinite(r.createdAt))) throw damaged()
  if (!(d.attempts as Record<string, unknown>[]).every((a) => typeof a.confirmedAt === 'number')) throw damaged()
  return d as unknown as ExportData
}
