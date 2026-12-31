import type { Entry, FacetId } from './types.ts'

export type MatchMode = 'german_headword' | 'german_form' | 'english' | 'choice'
export interface Question {
  entryId: string
  facetId: FacetId
  templateId: string
  /** What to do, in English. */
  instruction: string
  prompt: string
  promptLang: 'de' | 'en'
  /** Extra line, such as a translation. */
  context: string | null
  contextLang: 'de' | 'en'
  choices: string[] | null
  choiceLang: 'de' | 'en'
  accepted: string[]
  /** Right, but a part is missing: the article or the helper verb. */
  almost?: string[]
  match: MatchMode
  /** Shown as the right answer. */
  answer: string
  hint: string
}

const MODAL_FREE = 'as in a main clause'

const FORM_LABEL: Partial<Record<FacetId, string>> = {
  present_du: 'du form, present tense',
  present_er: 'er/sie/es form, present tense',
  preteritum: 'ich form, simple past (Präteritum)',
}

export function templatesFor(facetId: FacetId): [string, string] {
  switch (facetId) {
    case 'headword': return ['headword.from-english', 'headword.from-meaning']
    case 'context': return ['context.choice', 'context.typed']
    case 'rule_1': case 'rule_2': case 'rule_3': case 'rule_4': return [`${facetId}.a`, `${facetId}.b`]
    case 'meaning': return ['meaning.choice', 'meaning.typed']
    case 'article': return ['article.choice', 'article.typed']
    case 'plural': return ['plural.from-singular', 'plural.after-number']
    case 'auxiliary': return ['auxiliary.choice', 'auxiliary.in-sentence']
    case 'usage': return ['usage.0', 'usage.1']
    case 'comparative': return ['comparative.from-base', 'comparative.from-english']
    case 'superlative': return ['superlative.from-base', 'superlative.from-english']
    default: return [`${facetId}.from-infinitive`, `${facetId}.in-sentence`]
  }
}

function formOf(e: Entry, facetId: FacetId): string {
  const f = e.forms
  const v = {
    plural: f.plural, present_du: f.presentDu, present_er: f.presentEr, participle: f.participle,
    preteritum: f.preteritum, comparative: f.comparative, superlative: f.superlative,
  }[facetId as string]
  if (!v) throw new Error(`${e.id}: no form for ${facetId}`)
  return v
}

/** Stable order that does not depend on content order, so the right choice is not always first. */
function shuffled(items: string[], seed: string): string[] {
  const hash = (s: string) => {
    let h = 2166136261
    for (const c of s) h = Math.imul(h ^ c.codePointAt(0)!, 16777619)
    return h >>> 0
  }
  return [...items].sort((a, b) => hash(seed + a) - hash(seed + b) || a.localeCompare(b))
}

const firstLetterHint = (s: string) => `Starts with “${s[0]}”, ${[...s].length} characters.`

/** Builds the full question. `seed` varies choice order between sittings. */
export function buildQuestion(e: Entry, facetId: FacetId, templateId: string, seed = ''): Question {
  const sense = e.senses[0]!
  const a = e.assessment
  const base = {
    entryId: e.id, facetId, templateId, context: null as string | null, contextLang: 'en' as const,
    choices: null as string[] | null, choiceLang: 'de' as const, promptLang: 'de' as const,
  }
  const extra = a.acceptedForms?.[facetId] ?? []

  // A noun is always written with its article: die Tür.
  const the = e.forms.article ? `${e.forms.article} ` : ''
  const german = { accepted: a.acceptedDe.map((w) => the + w), ...(the && { almost: a.acceptedDe }), match: 'german_headword' as const, answer: the + e.headword, hint: firstLetterHint(e.headword) }

  switch (templateId) {
    case 'headword.from-english':
      return {
        ...base, ...german, instruction: e.partOfSpeech === 'verb' ? 'Write the German verb (infinitive).' : the ? 'Write the German word with der, die or das.' : 'Write the German word.',
        prompt: a.clueEn, promptLang: 'en',
      }
    case 'headword.from-meaning':
      return {
        ...base, ...german, instruction: e.partOfSpeech === 'verb' ? 'Which German verb do you need here? Write the infinitive.' : the ? 'Which German word do you need here? Write it with der, die or das.' : 'Which German word do you need here?',
        prompt: a.cloze.en, promptLang: 'en', context: `You need the word for: ${a.clueEn}`,
      }
    case 'context.choice': {
      const right = a.cloze.accepted[0]!
      return {
        ...base, instruction: 'Choose the word that fits.', prompt: a.cloze.de, context: a.cloze.en,
        choices: shuffled([right, ...a.distractorsDe.slice(0, 3)], seed + e.id), accepted: [right], match: 'choice', answer: right, hint: firstLetterHint(right),
      }
    }
    case 'context.typed':
      return {
        ...base, instruction: 'Fill the gap with the missing word.', prompt: a.cloze.de, context: a.cloze.en,
        accepted: a.cloze.accepted, match: 'german_headword', answer: a.cloze.accepted[0]!, hint: firstLetterHint(a.cloze.accepted[0]!),
      }
    case 'meaning.choice':
      return {
        ...base, instruction: 'Choose the meaning.', prompt: e.headword, context: sense.exampleDe, contextLang: 'de',
        choices: shuffled([sense.meaningEn, ...a.distractorsEn.slice(0, 3)], seed + e.id), choiceLang: 'en',
        accepted: [sense.meaningEn], match: 'choice', answer: sense.meaningEn, hint: `Not “${a.distractorsEn[0]}”.`,
      }
    case 'meaning.typed':
      return {
        ...base, instruction: 'Write the meaning in English.', prompt: e.headword, context: sense.exampleDe, contextLang: 'de',
        accepted: a.acceptedEn, match: 'english', answer: sense.meaningEn, hint: firstLetterHint(a.acceptedEn[0]!),
      }
    case 'article.choice':
      return {
        ...base, instruction: 'Choose the article.', prompt: `___ ${e.headword}`, choices: ['der', 'die', 'das'],
        accepted: [e.forms.article!], match: 'choice', answer: `${e.forms.article} ${e.headword}`, hint: e.explanation.summaryEn,
      }
    case 'article.typed':
      return {
        ...base, instruction: 'Write the word again with its article.', prompt: e.headword,
        accepted: [e.forms.article!, `${e.forms.article} ${e.headword}`], match: 'german_form',
        answer: `${e.forms.article} ${e.headword}`, hint: e.explanation.summaryEn,
      }
    case 'plural.from-singular':
    case 'plural.after-number': {
      const plural = formOf(e, facetId)
      const all = [plural, ...extra]
      return {
        ...base, instruction: 'Write the plural.',
        prompt: templateId === 'plural.from-singular' ? `${e.headword} → die ___` : `1 ${e.headword}, 2 ___`,
        accepted: [...all, ...all.map((p) => `die ${p}`)], match: 'german_form', answer: `die ${plural}`, hint: firstLetterHint(plural),
      }
    }
    case 'auxiliary.choice':
      return {
        ...base, instruction: 'Which verb forms the Perfekt?', prompt: `${e.headword} → ___ + ${e.forms.participle}`,
        choices: ['haben', 'sein', 'both'], accepted: [e.forms.auxiliary!], match: 'choice',
        answer: e.forms.auxiliary!, hint: 'Movement from A to B and change of state usually take sein.',
      }
    case 'auxiliary.in-sentence': {
      const accepted = e.forms.auxiliary === 'both' ? ['hat', 'ist'] : [e.forms.auxiliary === 'sein' ? 'ist' : 'hat']
      return {
        ...base, instruction: 'Write the missing helper verb.', prompt: `Er ___ ${e.forms.reflexive ? 'sich ' : ''}… ${e.forms.participle}.`,
        context: a.clueEn, accepted, match: 'german_form', answer: accepted.join(' / '),
        hint: 'Movement from A to B and change of state usually take sein.',
      }
    }
    case 'usage.0':
    case 'usage.1': {
      const u = a.usage![templateId === 'usage.0' ? 0 : 1]!
      return {
        ...base, instruction: 'Fill the gap.', prompt: u.de, context: u.en, accepted: u.accepted,
        match: 'german_form', answer: u.accepted[0]!, hint: e.explanation.summaryEn,
      }
    }
  }

  if (facetId.startsWith('rule_')) {
    const t = e.lesson!.tests[Number(facetId.slice(5)) - 1]![templateId.endsWith('.a') ? 0 : 1]
    return {
      ...base, instruction: `${e.headword}: fill the gap.`, prompt: t.de, context: t.en, accepted: t.accepted,
      match: 'german_form', answer: t.accepted[0]!, hint: e.explanation.summaryEn,
    }
  }

  const form = formOf(e, facetId)
  const accepted = [form, ...extra]
  if (facetId === 'comparative' || facetId === 'superlative') {
    const sup = facetId === 'superlative'
    const fromBase = templateId.endsWith('from-base')
    return {
      ...base, instruction: sup ? 'Write the superlative after “am”.' : 'Write the comparative.',
      prompt: fromBase ? `${e.headword} → ${sup ? 'am ___' : '___'}` : `${a.clueEn} → ${sup ? 'am ___ (most)' : '___ (more)'}`,
      promptLang: fromBase ? 'de' : 'en', context: fromBase ? null : `German word starts with “${e.headword[0]}”.`,
      accepted: sup ? [...accepted, ...accepted.map((f) => `am ${f}`)] : accepted,
      match: 'german_form', answer: sup ? `am ${form}` : form, hint: firstLetterHint(form),
    }
  }

  // The Perfekt is one answer, helper verb and participle together: ist gegangen.
  if (facetId === 'participle' && e.forms.auxiliary) {
    const helpers = { sein: ['ist'], haben: ['hat'], both: ['hat', 'ist'] }[e.forms.auxiliary]
    const self = e.forms.reflexive ? ['sich ', ''] : ['']
    const full = helpers.flatMap((h) => self.flatMap((r) => accepted.map((p) => `${h} ${r}${p}`)))
    return {
      ...base, instruction: 'Write the Perfekt (er/sie/es) with hat or ist.',
      prompt: templateId.endsWith('from-infinitive') ? `${e.headword} → ___ ___` : `heute: ${e.headword} · gestern: ___ ___`, context: a.clueEn,
      accepted: [...full, ...['er', 'sie', 'es'].flatMap((p) => full.map((f) => `${p} ${f}`))], almost: accepted,
      match: 'german_form', answer: full[0]!, hint: `${firstLetterHint(form)} Movement from A to B and change of state usually take ist.`,
    }
  }

  const pronoun = { present_du: 'du', present_er: 'er', preteritum: 'ich' }[facetId as string]
  const fromInfinitive = templateId.endsWith('from-infinitive')
  const label = FORM_LABEL[facetId]!
  const start = pronoun ? pronoun[0]!.toUpperCase() + pronoun.slice(1) : ''
  const wordOrder = e.forms.separable && pronoun ? `, ${MODAL_FREE}` : ''
  return {
    ...base, instruction: `Write the ${label}${wordOrder}.`,
    // The verb is always given, so only the form is asked.
    prompt: fromInfinitive ? `${e.headword} → ${pronoun ? `${pronoun} ` : ''}___` : `${start} ___ (${e.headword})`,
    context: fromInfinitive ? null : a.clueEn,
    accepted: pronoun ? [...accepted, ...accepted.map((f) => `${pronoun} ${f}`)] : accepted,
    match: 'german_form', answer: pronoun ? `${pronoun} ${form}` : form, hint: firstLetterHint(form),
  }
}

/** Picks a prompt that differs from the one that counts most: first pass, else the last one seen. */
export function pickTemplate(facetId: FacetId, avoid: string | null): string {
  const [first, second] = templatesFor(facetId)
  return avoid === first ? second : first
}
