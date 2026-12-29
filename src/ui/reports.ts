import { stageNo } from '../engine/levels.ts'
import type { ContentReport, Corpus } from '../engine/types.ts'
import { FACET_LABEL } from './labels.ts'

/** Plain text with everything needed to find and fix the word, including what the app showed. */
export function reportText(list: ContentReport[], corpus: Corpus): string {
  return [`Wortanker: ${list.length} reported ${list.length === 1 ? 'mistake' : 'mistakes'}`, ...list.map((r, i) => {
    const e = corpus.entries.get(r.entryId)
    const word = e ? `${e.forms.article ? `${e.forms.article} ` : ''}${e.headword}` : r.entryId
    return [
      `${i + 1}. ${word}${e?.senses[0] && !e.lesson ? ` = ${e.senses[0].meaningEn}` : ''}`,
      `   Problem: ${r.reason}`,
      ...(e?.senses[0] ? [`   Sentence: ${e.senses[0].exampleDe}`] : []),
      `   Where: ${e ? `${e.level} stage ${stageNo(corpus.manifest, e.batchId)}, ` : ''}${r.facetId ? `question "${FACET_LABEL[r.facetId] ?? r.facetId}"` : 'word page'}${r.templateId ? ` (${r.templateId})` : ''}`,
      `   Id: ${r.entryId}, list ${r.contentVersion}, ${new Date(r.createdAt).toISOString().slice(0, 10)}`,
    ].join('\n')
  })].join('\n\n')
}
