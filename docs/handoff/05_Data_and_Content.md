# Data model and content production

## Storage paths

Static /content/{corpusVersion}/manifest.json: corpus ID/version/hash, publication status, language, batches, entry file names, policy version, attribution manifest.
Static entries.json: validated entries with stable IDs, senses, forms, required facets, question templates and source references. Shard by batch if useful; cache manifest and only needed shards.
Firestore /users/{uid}: settings, timezone, introducedThrough, highestBatchOpened, corpusVersion, policyVersion and gateRevision. Do not store all attempt history in one document.
/users/{uid}/words/{entryId}: per-facet states (bounded to declared facets), derived status, revision and confirmed timestamps.
/users/{uid}/attempts/{eventId}: immutable answer event; questionId/templateVersion, entryId/facet IDs, assistance flags, normalised answer or minimised raw response, outcome, sessionId/deviceId, observedAtClient, committedAtServer and policyVersion.
/users/{uid}/sessions/{sessionId}: state, activeSeconds, last position, selected IDs, sync counters and start/end timestamps.
/users/{uid}/bedtime/{dateKey}: selection version, entry/facet IDs, reasons, source sessions, completion stats.
/users/{uid}/gates/{receiptId}: corpus/policy versions, previous/next batch, revision and evaluation time.

Device ID random per installation, not hardware fingerprint. Timestamp fields documented UTC; date keys Berlin calendar dates. Store enum identifiers, not translated UI labels. Content IDs never derived solely from mutable display text.

## Schema and sample status

Included entry_schema.json validates the core editorial record, not a full database rules specification. sample_entries.json contains three illustrative developer fixtures; sources marked reference_only and publicationStatus draft mean these are NOT reviewed production lessons. No claim is made that the 2,500-entry corpus is delivered. Each production fixture needs exact fact/rule source locators, rights decision and a qualified language review. Question templates/accepted answers must be versioned separately or added to an extended schema before implementation.

## Provenance record

source id, provider/title, exact URL or book edition/section/page, access date, role (fact verification / rule justification / licensed text / audio), permission status, licence, attribution text, source revision where applicable. A generic homepage is not sufficient justification for a specific rule. Reference-only means no copied expression or audio. Do not invent page numbers. Every required facet must have applicable fact verification; every general rule explanation has a rule reference and scope/exception note.

## Editorial pipeline

1. Define 2,500 headword scope and coverage matrix using official B1 references as checks, not a copied exercise bank. 2,400 Goethe lexical units are not necessarily 2,400 distinct headwords; deduplicate carefully.
2. Prioritise everyday use, then A1/A2/B1 pedagogical sequence. The user has A2 course experience but no automatic competency credit.
3. Verify article, plural, sense, present forms, auxiliary and participle against credible lexical sources. Write own English meanings/examples, or use licensed material with attribution.
4. Add grammar rules from selected reputable references, marking lexical exceptions honestly. Avoid generating inaccurate 'all nouns of type X' statements.
5. Generate candidate exercises with finite accepted answers and sense clues. A German-language reviewer checks all published entries and distractors. AI can draft but cannot approve itself.
6. Confirm rights for imported text/audio at item level. Wiktionary has reusable text subject to its applicable attribution/share-alike terms; handle source revisions and additional media licences. Do not assume dictionary facts permit copying entire entry wording.
7. Run schema, duplicates, required facet coverage, accepted answer, broken URL and licence validation. Verify each batch has exactly 100 ordered IDs in the full release.
8. Pilot 100 reviewed entries and compare learner errors with content errors. Lock corpus version and ship reviewed batches progressively; full '2,500 ready' label only when all are approved.

## Provisional topic sequence

Batches 1–7: introductions/people; time/routines; food/shopping; housing/objects; city/travel; work/leisure; health/family and foundational verbs.
Batches 8–15: experiences/past; appointments/services; housing/moving; clothes/comparison; health/advice; work schedules; plans/invitations; education/relationships.
Batch 16: bridge topics and remaining A2 items, then B1 sense expansion.
Batches 17–25: travel problems; career/applications; money/contracts; media/technology; relationships/opinions; society/environment; complaints/requests; planning/discussion; mixed B1 gaps and consolidation.
This sequence is an editorial proposal, not a mapping already verified against every source. Grammar attaches to words and errors rather than becoming an unrelated mandatory textbook course. New batches contain new headwords; consolidation exercises reuse old words without double counting.

## Integration register

DW Nicos Weg: free A1–B1 course reference, supplementary only; no copying/embedding permission established here.
vhs-Lernportal: educational reuse statement with rights-holder exceptions; no blanket corpus import approval.
SCHUBERT online tasks: links allowed, incorporation into own collections/websites prohibited under cited terms.
Goethe Deutsch für dich: free skills exercises; no public score integration verified.
telc Deutsch B1: official exam alignment and free sample test/audio; downloading for practice is not assumed redistribution permission.
Wiktionary: candidate licensed lexical material; pin source/licence/revision and segregate copied/adapted content with required attribution. Not an automatically approved dump import.

## Content incident policy

Report errors with content version and question ID. Triage incorrect fact, ambiguous answer, broken source and rights issue. Suspend affected question/facet if wrong, show gate blocker as 'content repair pending' with no false pass. Publish correction with migration notes; preserve unrelated evidence. Do not force endless practice on a known defective item. Owner may continue other current-batch practice while repair is pending.
