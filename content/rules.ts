/** Plain rule notes. Each says whether it is a rule or a fact to memorise. */
export interface Rule { summaryEn: string; scope: string; exceptions: string }
const rule = (summaryEn: string, scope: string, exceptions: string): Rule => ({ summaryEn, scope, exceptions })

export const RULES = {
  gender_fact: rule('The article must be learned with this word.', 'A fact about this word, not a rule.', 'No reliable rule predicts it.'),
  male_person: rule('Words for male people are usually masculine.', 'People, family members and jobs.', 'Das Kind is neuter whatever the child’s gender.'),
  female_person: rule('Words for female people are usually feminine.', 'People, family members and jobs.', 'Das Mädchen is neuter because of -chen.'),
  in_suffix: rule('Female job and role words ending in -in are feminine. The plural is -innen.', 'Nouns formed with the ending -in.', 'Words that merely end in the letters “in”, such as der Termin.'),
  n_noun: rule('This masculine noun adds -(e)n in every form except the nominative singular.', 'Weak masculine nouns, such as der Student and der Mensch.', 'Der Name also adds -s in the genitive: des Namens.'),
  plural_only: rule('This word is used only in the plural, so it has no singular article.', 'A small group, such as die Eltern and die Leute.', 'For one person use another word, such as der Vater.'),
  no_plural: rule('This word has no ordinary plural in this meaning.', 'Amounts and materials, such as das Geld.', 'Die Gelder exists for funds in formal language.'),
  time_masc: rule('Days, months, seasons and most times of day are masculine.', 'Der Montag, der Januar, der Morgen, der Abend.', 'Die Nacht is feminine; die Woche and das Jahr do not follow this.'),
  e_fem: rule('Most nouns ending in -e are feminine, with plural -n.', 'A strong tendency for things and ideas.', 'Der Name, der Junge, das Ende.'),
  ung_fem: rule('Nouns ending in -ung are feminine, with plural -en.', 'Nouns formed with the ending -ung.', 'Short words where -ung is part of the stem, such as der Sprung.'),
  regular: rule('Regular verb: the stem stays the same and the participle is ge- + stem + -t.', 'Regular verbs without a prefix.', 'Stems ending in -t or -d add an extra -e-: du arbeitest, gearbeitet.'),
  strong: rule('Irregular verb: learn the participle with the infinitive.', 'A fact about this verb.', 'The present tense keeps the same vowel.'),
  strong_i: rule('Irregular verb: e changes to i or ie in the du and er forms.', 'Many common verbs with e, such as sprechen, geben and sehen.', 'Not all: gehen and verstehen keep e.'),
  sein_move: rule('The Perfekt uses sein because the verb shows movement or a change.', 'Movement from one place to another, or a change of state.', 'Bleiben and sein also use sein.'),
  irregular: rule('Highly irregular verb: learn each form.', 'A fact about this verb.', 'In everyday speech, war, hatte and wurde are common for the past.'),
  modal: rule('Modal verb: ich and er have the same form without -t. A second verb goes to the end in the infinitive.', 'Können, müssen, wollen, sollen, dürfen, mögen.', 'With a second verb, the Perfekt uses the infinitive, so the participle is not tested here.'),
  inseparable: rule('The prefix ver- never separates, and the participle has no ge-.', 'Prefixes be-, emp-, ent-, er-, ge-, miss-, ver-, zer-.', 'The rest of the participle may still be irregular.'),
  separable: rule('The prefix goes to the end of a main clause, and -ge- stands inside the participle.', 'Prefixes such as ab-, an-, auf-, aus-, ein-, mit-.', 'In a subordinate clause the verb stays together: …, weil ich früh aufstehe.'),
  dative_verb: rule('Irregular verb. The person who gets help is in the dative: Ich helfe dir.', 'Helfen and a limited group of verbs, such as danken and gefallen.', 'Most verbs take the accusative.'),
  adj_regular: rule('Comparative: -er. Superlative: am …-sten.', 'Regular adjectives.', 'After -t, -d, -s, -ß or -z the superlative often adds -e-: am schlechtesten.'),
  adj_umlaut: rule('This short adjective adds an umlaut: -er and am …-(e)sten.', 'Common one-syllable words with a, o or u, such as alt, jung and groß.', 'Not all do; learn them individually.'),
  adj_irregular: rule('Irregular comparison: gut, besser, am besten.', 'A fact about this word.', 'Other irregular words include viel and gern.'),
  adj_no_comparison: rule('This adjective is not normally compared.', 'Adjectives that are either true or not.', 'Comparison can appear in playful speech.'),
  prep_dative: rule('This preposition always takes the dative.', 'Aus, bei, mit, nach, seit, von, zu.', 'Common short forms: beim, vom, zum, zur.'),
  prep_accusative: rule('This preposition always takes the accusative.', 'Durch, für, gegen, ohne, um.', 'Only the masculine article visibly changes: der → den.'),
  prep_two_way: rule('Accusative for direction (wohin?), dative for position (wo?).', 'An, auf, hinter, in, neben, über, unter, vor, zwischen.', 'Short forms: in + dem = im, in + das = ins.'),
  negation_nicht: rule('Nicht negates verbs, adjectives, adverbs and phrases with a preposition.', 'Everything except a noun with ein or no article.', 'Use kein for those nouns: Ich habe kein Auto.'),
  negation_kein: rule('Kein negates a noun with ein or no article, and takes the endings of ein.', 'Nouns with ein or no article.', 'With der, die, das or mein, use nicht.'),
  verb_last: rule('After weil the conjugated verb goes to the end.', 'Subordinate clauses with weil, dass, wenn, ob.', 'After denn the word order does not change.'),
  gern: rule('Gern with a verb means that you like doing it. It usually follows the verb.', 'Activities: Ich lese gern.', 'For liking a person or thing, use mögen.'),
} satisfies Record<string, Rule>
export type RuleKey = keyof typeof RULES
