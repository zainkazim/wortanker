/** NFC, trimmed, single spaces, no final sentence punctuation. Case, umlauts and ß are kept. */
export const clean = (s: string): string =>
  s.normalize('NFC').replace(/[\u2018\u2019]/g, "'").trim().replace(/\s+/g, ' ').replace(/\s*[.!?]+$/, '')

export const lower = (s: string): string => clean(s).toLocaleLowerCase('de-DE')

/** Spelling without umlaut keys, for near-miss labels only. */
export const transliterate = (s: string): string =>
  s.replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/ß/g, 'ss')
    .replace(/Ä/g, 'Ae').replace(/Ö/g, 'Oe').replace(/Ü/g, 'Ue')

export const cleanEnglish = (s: string): string =>
  lower(s).replace(/^(to|the|a|an) (?=\S)/, '')

/** Loose key for dictionary search: "Tür", "tuer" and "tur" all find Tür. */
export const searchKeys = (s: string): string[] => {
  const l = lower(s)
  const plain = l.normalize('NFD').replace(/\p{M}/gu, '').replace(/ß/g, 'ss')
  return [...new Set([l, transliterate(l), plain])]
}
