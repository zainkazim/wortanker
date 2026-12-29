# Learning engine and strict advancement

## Counting and content units

An entry is a headword plus part of speech and explicit sense scope. Conjugations and plurals do not count as extra vocabulary. Different senses normally stay under one entry; materially different parts of speech may have separate IDs, with a deduplication report. Phrases have their own collection and do not inflate the 2,500 headword target. Inflected forms remain independently testable facets.

Provisional content allocation: 700 A1, 850 A2, 950 B1; editorial targets, not official CEFR counts. Put A1 items at positions 1–700, A2 at 701–1550 and B1 at 1551–2500; batch 16 crosses the allocation boundary and must say so. Freeze entry order within a released corpus version. Curators may change the allocation before publication.

## Required facets

All entries: English/context prompt to German headword recall, and German/context to meaning. Ambiguous English prompts must add a sense clue. For meaning selection, show at least four plausible choices; delayed meaning check must use a different template or controlled typed answer.

Nouns: article; headword recall; meaning; plural where used. Plural-only nouns and nouns without an ordinary plural require explicit applicability and explanation, never invented forms. A full input such as 'die Entscheidung' may assess headword and article separately, but only if both were explicitly prompted; revealing either answer invalidates affected evidence.

Verbs: headword; meaning; present du/er forms; Perfekt participle and auxiliary. Required Präteritum form for sein/haben/modals and any other entry flagged by the editorial B1 scope. Separable-prefix behaviour and governed preposition/case become required when part of the selected sense. Reflexive pronoun included when required by the verb sense. Apply exceptions for impersonal, defective and otherwise inapplicable forms; never blindly generate every form for every verb.

Adjectives: headword and meaning; comparison forms where ordinary and pedagogically relevant. Other parts of speech: headword, meaning and one controlled use check where needed to disambiguate function. Each entry ships an immutable requiredFacetIds array. Optional example/speaking/self-report activities never pass required facets.

This policy teaches forms in stages but does not silently lower their gate requirements. The word page lists the entire required scope up front. Full adjective declension tables are grammar support, not a mandatory cross-product of every adjective and case.

## Facet evidence model

Each facet keeps status, successful unassisted stage, last error, last eligible success, next due time and content/policy version. Statuses: not_started, learning, needs_practice, awaiting_delay, certified, review_due. A word's display state is derived from its facets, not independently editable.

A correct answer with a hint, revealed answer, transliteration assistance or answer-bearing reference panel is practice only. German keyboard buttons for ä/ö/ü/ß are input aids, not hints. Audio is answer-bearing for headword recall; disable it during that check. Dictionary browsing during a quiz marks the active question assisted; pause/resume alone is permitted.

First eligible unassisted pass -> awaiting_delay. Second eligible pass -> certified only when >=20 hours, separate session and separate Europe/Berlin calendar date from first pass. Same-day repetition is encouraged but cannot certify. Question variants must differ. A wrong or revealed answer before certification resets the consecutive qualifying chain; correct it, then establish a new first pass. Never multiply one answer into hidden certification for unrelated facets.

After certification, set dueAt = certification time +3 days. Successful scheduled reviews advance intervals to +7, +14, +30, +30 days. One eligible review checks the facet currently due, not the whole word; word retained count requires every required facet to be certified and not due or failed. A wrong/revealed review -> needs_practice and stage zero, followed by new first and delayed passes. Historical highest batch remains visible.

## Gate definition

The action 'Unlock next batch' is enabled only if:
1. Every required facet in the active batch is certified and not due.
2. All due or failed required facets in previously introduced batches have been cleared.
3. All relevant attempts are confirmed synced; a successful online transaction validates current state.
4. Content version is consistent; no unresolved blocking correction exists.

No percentage rounding: 99/100 is locked. Final batch uses the same predicate and changes the label to 'All batches passed'. That milestone never says permanent mastery.

If older reviews become due after a batch is opened, do not erase the opened batch or history. Pause new introductions and further batch advancement until those reviews are resolved; allow current-word practice and browsing. A delayed checkpoint not yet eligible is not overdue; display its earliest time. If everything is awaiting delay, offer optional practice or tell the learner to return later. Never demand useless repetitions just to fill a timer.

Opening all word pages is allowed; earning journey evidence is restricted to introduced entries. This intentionally separates dictionary access from journey advancement. No skip, test-out, manual 'I know it', timer completion or streak bypass in MVP. A developer seed/reset control must not exist in production UI.

## Time and pacing

100 is a batch size and desired exposure ceiling. 45 minutes cannot guarantee 100 thoroughly practised words. Proposed normal day: 10 min due reviews, 15 min new entries within the current batch, 10 min morphology, 7 min contextual checks, 3 min exit review. Adapt towards reviews when needed. Stop/resume supported. Reaching 45 minutes completes the effort target only, never the batch.

Timer counts visible, focused in-app interaction. Pause on hidden tab, lock screen or after 90 seconds idle; show resume control. Audio playback initiated in-app can count while visible. No fabricated measurement of off-site study. Use monotonic elapsed timer for session duration, UTC for intervals and Europe/Berlin for day labels (DST tests required).

## Bedtime review

Generate a versioned set after the main session; refresh on request if more practice has occurred. Proposed maximum: 12 entries prioritising today's failed facets, repeated morphology errors, then older due items and a sample of new entries. Show why each was selected. A 5–10 minute set does not claim to clear every outstanding review; show remaining due count.

Bedtime answers use exactly the same scoring and time rules. Answer list/reveal mode never passes a facet. Keep prompt-only list, reveal-all study list and short quiz as distinct modes. If no main session exists, offer an older-due set labelled accordingly. No new entries introduced automatically at bedtime.

## Answer normalisation

Unicode NFC; trim outer whitespace; collapse duplicate spaces. Ignore final sentence punctuation where it is not the tested skill. Headword recognition may tolerate noun capitalisation but label it and make no spelling claim; a dedicated spelling check requires proper capitalisation. Umlauts and ß remain distinct in strict recall. ae/oe/ue/ss substitutions can be labelled near-miss practice but cannot pass a spelling/form facet. Do not replace every 'ss' with 'ß'. Typos receive feedback, not silent success. Accepted alternatives must be curated per question/sense; never fuzzy-match a wrong conjugation or article. Controlled sentence gaps have finite accepted forms. Free writing is practice-only unless a human reviews it; no claimed AI certainty.

## Explain the answer

Feedback contains correct form, simple English explanation, original example, rule scope, exceptions and source drawer. Distinguish productive rule ('-ung nouns are feminine') from lexical fact ('this plural must be learned'). Do not invent a universal gender or plural rule. Multiple-choice distractors are reviewed; feedback should explain the actual error, not merely say wrong.
