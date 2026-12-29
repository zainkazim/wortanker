# Wortanker — Developer Handoff

Version 1.0 · 29 December 2026


Prepared 29 December 2026. Working identity and proposed technical baseline; product is not built or deployed.

Read in order: 01 product, 02 learning engine, 03 UX/brand, 04 architecture/operations, 05 content/data, 06 QA, 07 roadmap, 08 sources, 09 diagrams. Start implementation only after reviewing confirmed vs proposed decisions.

Included machine-readable aids: entry_schema.json, sample_entries.json (three DRAFT fixtures, not a curriculum), proposed_settings.json, implementation_backlog.csv, four editable Mermaid diagrams and validation_report.txt. Wortanker_Developer_Handoff.md combines the human-readable documents. Wortanker_Developer_Handoff.html is an offline reading copy; Mermaid source is visible as code there, not rendered. Use Markdown/Mermaid tooling for diagram rendering.

Not included: 2,500-word reviewed corpus, implementation source, final logo, production accounts, live website, domain registration or tested integrations. This is a specification package for estimation and implementation, not an app delivery.

Primary invariant: no next batch until every required facet passes, delayed recall is confirmed, older required reviews are clear and online state is synced. 100 words is a batch/exposure target, never guaranteed daily mastery. All core learning stays in one tab.


# Product and decisions

Version 1.0 · 29 December 2026 · Prepared for developer handoff

Status: planning specification, not a built or deployed application. User requirements are confirmed below; brand, architecture, thresholds and detailed interactions are proposed implementation defaults. No domain, provider permission, production account, full corpus or audio library has been procured. Do not treat this handoff as a validated language curriculum or exam-readiness certificate.

## Product definition

Working name: Wortanker. An advanced German pocket dictionary with a fixed, reviewed 2,500-entry learning collection and a strict recall journey. It helps Zain build usable vocabulary away from the screen. Short game-like interactions support vocabulary retention; grammar and telc B1 preparation support that purpose. This is not a portal requiring learners to complete multiple external courses.

## Confirmed requirements

R01: fixed curated list; no daily manual word collection required.
R02: target 2,500 entries, organised from A1 foundations towards B1; English explanations and German learning content.
R03: 45 minutes of daily study plus 5–10 minutes before sleep; extra revision visits allowed.
R04: preferred capacity of 100 new entries in an active batch. This is a target for exposure, not a daily promise of mastery.
R05: never advance the journey on average scores, exposure, timer completion or streaks. Every required word check must pass, with delayed recall.
R06: show exactly which words and facets are known, pending, mistaken and due.
R07: teach noun articles/plurals and relevant verb forms, with justified feedback and references where needed.
R08: one URL and one-tab core experience across phone and desktop; signed-in progress sync.
R09: no microphone requirement. Listening output is allowed; do not infer pronunciation or speaking fluency from typed answers.
R10: prepare relevant language for telc Deutsch B1 while keeping vocabulary the central use case.
R11: make practice enjoyable without reducing the quality of recall evidence.
R12: use free resources where practical, subject to permission and reliable access.

## Proposed defaults, subject to pilot

D01: 25 ordered batches of 100, divided into ten groups of ten. A group is navigation, never an advancement bypass. All 2,500 entries searchable from day one; studying future entries in browse mode does not produce gate evidence.
D02: React + TypeScript + Vite single-page app, Firebase Hosting (classic Hosting, not App Hosting), Google sign-in and Firestore on Spark initially. No backend functions or paid AI dependency for MVP.
D03: each required facet passes twice unassisted: first recall and delayed recall at least 20 hours later in a different session and on a different Europe/Berlin calendar date. This is an engineering starting policy, not a scientifically validated mastery threshold.
D04: after certification, review intervals 3, 7, 14 and 30 days after successful reviews, then every 30 days. Failed review immediately blocks advancement until repaired and rechecked after delay.
D05: no required external embeds, course APIs, webhooks, email, push notifications or third-party tracking in MVP.
D06: browser speech synthesis as best-effort audio, not a normative pronunciation source. Licensed reviewed audio can replace it later.

## Scope and non-goals

MVP: 100 reviewed entries, all core screens, facet assessment, strict gate, review scheduling, bedtime set, sign-in/sync, export, content provenance and accessibility. Extend the same content pipeline to 2,500 only after pilot acceptance.

Not MVP: unrestricted AI marking, speaking assessment, social leaderboards, user-generated vocabulary, tutor marketplace, subscription system, complete telc course, full mock exam engine, scraping providers or a universal course-results aggregator.

## Success measures

Primary: unassisted delayed recall per facet, recurring errors reduced, and follow-up retention. Secondary: session completion, bedtime participation, active minutes and practical sentence checks. All metrics exclude unconfirmed local writes until synced. A count of 2,500 introduced is not 2,500 retained, nor proof of B1.

## Decision log

The earlier course-aggregator direction is superseded. The user corrected the central use case to a fixed-list vocabulary dictionary with revision. Google Apps Script + Sheets was explored; Firebase is now the proposed production baseline because mobile routing, offline practice queues, state synchronisation and fine-grained records are central. Sheets remains optional for editorial import/export, not the live learner database. All these architectural choices are recommendations, not user-approved vendors.

Blocking publication decisions: approve working brand; complete content rights/review; confirm first cohort and access policy; approve deployment project/region; verify audio fallback. Exam date is unknown and does not block the dictionary pilot. Reminder time/channel is unknown and reminders remain off. Production release and account setup are not authorised by documentation alone.


---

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


---

# UX, brand and interaction specification

## Proposed identity

Working name: Wortanker (word + anchor). Tagline: 'Words that stay.' German supporting line: 'Wörter, die bleiben.' Name is a recommendation, not approved or legally cleared; domain/app-store/trademark availability has not been researched. No existing product endorsement implied.

Logo concept: an open pocket dictionary whose central bookmark descends into a simple anchor-like curve. Rounded geometry, single-colour version first; no owl, flag, Duolingo mascot or copied wordmark. Designer must test recognisability at 16/32 px and avoid a nautical illustration. Deliverables later: original SVG, 192/512 PNG, monochrome SVG, favicon and spacing rules. This package specifies a concept; it does not contain a final logo asset.

## Colour tokens (proposed)

| Token | Hex | Role |
|---|---|---|
| ink | #142D35 | Main text and strong navigation |
| primary | #0B6B63 | Main button and selected navigation |
| primary_soft | #E3F2EF | Selected backgrounds |
| canvas | #F7F5EF | Warm off-white application background |
| surface | #FFFFFF | Cards and dictionary pages |
| accent | #F3C969 | Decorative highlights; dark text only |
| error | #A52A3A | Errors and failed-check labels |
| muted | #52646B | Supporting text |

Gender cannot be signalled by colour alone. Show der/die/das explicitly; use the same accessible typography. Validate actual combinations to WCAG 2.2 AA before delivery; do not assume all token pairings pass. Dark mode is later scope with separate tested tokens.

Typography: system-ui sans-serif first for no external font dependency. German words at 28–36 px on detail pages, body >=16 px, comfortable line height. Tabular numerals for progress counts. Use real text, not images of words. Minimum target size 44 px preferred. Respect reduced motion; animation <=250 ms, no forced sound. UI in English initially with simple German labels where helpful.

## Navigation

Single SPA with bottom navigation: Today, Dictionary, Journey, Progress. Tonight is a prominent shortcut inside Today and available via /tonight. Settings and References accessed from profile/menu. All learning content stays in the same tab. Browser back restores screen, filters and active draft. Sign-in may use a same-tab redirect; preserve return route. If a browser cannot complete secure sign-in, show recovery instructions without opening a surprise window.

## Routes and screen requirements

/login: product promise; Google sign-in; privacy summary; no fake account creation for providers.
/today: active batch, effort timer, due count, Resume button, remaining checks, earliest delayed checkpoint, tonight shortcut. Label '100 entries in this batch', never '100 mastered today'.
/dictionary: search by German or English, case/diacritic-aware suggestions, POS/level/status filters, pagination or virtual list; default headword order. Search all 2,500 when published, including locked future entries.
/word/:id: headword, noun article/plural or verb forms; play audio; meanings; original examples; related words; required checks; last mistakes; sources. Future-entry badge explains browse-only state. No manual mark-known control.
/practice/:sessionId: one question, concise progress within round, input/choices, Check button, feedback, Why? drawer, continue. Pause, exit and resume. Word reveal/hint explicitly affects evidence. Distinguish practice success from gate success.
/journey: ordered 25 batches, current batch expanded to groups of ten; historical milestones and present review blockers. Locked batch shows exact reason. Progress e.g. '93 passed checkpoint · 7 pending' with pending facet breakdown.
/progress: exact introduced/recognised/recalled/certified-current/due counts; no overlapping counts added into false total. Facet heatmap, mistake list, active study history. Filters to find every failed word. No universal 'B1 80%' or fluent claim.
/tonight: 5–10 minute set, selected reasons, prompt-only/reveal/quiz modes and total outstanding reviews.
/settings: timezone display (Berlin default), sound/motion preferences, session target, export/delete controls, privacy and optional reminders off.
/references: source catalogue, content licence notices, per-entry provenance, provider links and update dates.

## Fun without losing evidence

Ten-entry groups and short varied rounds; small celebration for real delayed checkpoints; collectible milestone marks per batch. Award effort points separately from knowledge counts. Retry with a new prompt after intervening items, not immediate answer copying. No hearts/lives, punitive resets, public competition or shame copy. Streak optional, never affects locks. 'Not yet' and precise correction replace exaggerated praise. Avoid animations after every question.

## Example interaction

Question: '___ Entscheidung' (article recall). Input: 'der'. Feedback: 'die Entscheidung. Nouns ending in -ung are feminine.' Why? shows original example, scope and verified reference. Retry later, after other questions. A correct retry establishes first evidence only; delayed check still required. Example forms need editorial validation before publication.

## Error and empty states

Offline: 'Practice is saved on this device. Advancement waits for sync.' Pending delay: 'Next checkpoint available tomorrow after 18:20.' Quota/network failure: preserve local attempts, retry safely and show timestamp of last sync. Missing audio: text practice remains available; listening check marked unavailable, not passed. Bad content report: record question/content version and reason, never expose other account data.

## Accessibility and device acceptance

Keyboard-only completion, visible focus, screen-reader labels and feedback announcements without reading answers early. Audio never auto-plays in recall mode. Test 320 px width, 200% zoom, Windows Chrome/Edge, Android Chrome and iOS Safari. Use proper German language attributes inside English UI. No reliance on hover. Source drawer and confirmation dialogs trap focus and restore it. Confirm destructive deletion separately from ordinary study.


---

# Architecture, integrations and deployment

## Proposed baseline

React + TypeScript + Vite SPA, browser IndexedDB outbox/cache, Firebase Authentication Google provider, classic Firebase Hosting, Cloud Firestore. Pin supported current package versions at implementation and commit lockfile; this document does not prescribe unchecked version numbers. Use a typed pure learning engine separate from UI and persistence.

Published reviewed content is bundled as versioned static JSON with the website. Content is not queried from live third-party services during practice. Firestore stores personal settings, append-only attempts, per-facet state, sessions, bedtime sets and gate receipts. Publish content via repository review/CI, not learner writes. Hosting rewrite fallback serves index.html for app routes; static content hashes allow immutable caching, index/service worker must update safely.

Why not Apps Script as the main UI: it remains viable for a simple prototype, but is no longer the recommended baseline for this exact offline, mobile, state-rich requirement. Avoid two learner databases or an additional Sheets sync dependency. Optional editorial Sheets exports are validated into JSON and reviewed before publication.

## Cost envelope

Start with Spark and no billing account. Confirm current eligibility/quotas before deployment. No Cloud Functions, Cloud Run, App Hosting, external AI API or scheduled email dependency in MVP. Standard hosting/auth/Firestore usage is subject to applicable free limits; free is not a perpetual guarantee. Monitor operations and storage; do not silently enable Blaze. If paid backend evaluation is later needed, obtain a budget and revised architecture first. Google sign-in setup/authorised domains require project configuration.

## Trust boundary

This is a private learning record, not a high-stakes certification. The client computes scoring from published answer keys; a determined signed-in owner can tamper with their own results using developer tools. Firestore rules protect accounts and data shape, not independent linguistic truth. Do not advertise anti-cheat or examiner authority. A server-authoritative engine would require a separately budgeted backend and API.

Initial production access: one owner UID allowlist. Deny anonymous reads/writes. Rules require auth.uid == path UID and allowed UID; immutable attempts create-only with allowlisted fields, size/type bounds and server timestamp consistency. Users cannot modify content, policies or another account. Derived state writable only within schema bounds by owner; this does not prevent own-account fabrication. Admin credentials never shipped to browser. Firebase web configuration is not an admin secret. Render content as text/sanitised reviewed markup; no arbitrary user HTML.

## Persistence and concurrency

Local answer -> IndexedDB outbox with UUID eventId -> online transaction checks /attempts/{eventId}. If exists, do not reapply. Otherwise read affected facet state and current state revision, apply deterministic reducer, create event plus new facet state and increment revision atomically. Transaction may retry; reducer must be pure and produce no side effects. One active session write queue per device. Use per-facet transactions for attempts; never a single transaction for 2,500 words.

Event eligibility order is confirmed commit order, not device wall-clock order. A serverTimestamp on each attempt and a confirmed timestamp for the facet's first pass anchor delayed evidence. transaction reads prior confirmed timestamps; use a clock-offset estimate for display only. Conservative eligibility: before certifying, perform online transaction whose rules require request.time >= prior confirmed timestamp +20h; request.time calendar checks must be implemented/tested or derive separate-day requirement conservatively through a trusted UTC timestamp and supported timezone calculation. Because rules cannot simply trust arbitrary client timezone fields, strict anti-tamper date verification is out of MVP; disclosed private-user trust model applies. Production UX still enforces the Berlin separate-day condition.

Offline answers retain observed client time for history but receive eligibility time at server confirmation. They cannot retroactively earn elapsed time or unlock a batch. Label locally correct vs confirmed. Outbox replay follows local sequence; cross-device concurrency serialises through transactions. If another device has already changed a facet, recompute using latest state, never overwrite from an old snapshot.

Gate validation online: read all 2,500 or fewer per-entry summary documents (required-facet states grouped per entry), current policy and gate revision in a consistent transaction; verify current and earlier introduced states and pending local work. For a single learner this is feasible but benchmark read volume. No writes in callback until all reads complete. Produce gate receipt with corpus/policy version, introducedThrough and evaluatedAt. Enforce all attempt transactions read/write a shared user gateRevision doc; gate transaction reads/writes it so simultaneous changes retry. New due times after commit affect subsequent introductions but do not invalidate historical receipt. Security rules do not independently re-evaluate all word states; this is trusted-client MVP logic. If full reads become expensive, add indexed summaries after correctness tests, not before.

Firestore transactions fail offline; IndexedDB queue is the deliberate fallback. Do not rely on Firestore offline last-write-wins to resolve learning-engine conflicts. Avoid enabling a second persistent Firestore write queue for the same events. Bound and purge local cache on sign-out; scope caches by UID/corpusVersion. Never show previous user's cache after account switch. Practice can resume offline only after first successful login and content download; first login needs network.

## Interfaces (internal contracts, not third-party endpoints)

AuthGateway.signInRedirect(), restoreSession(), signOut().
ContentRepository.getEntry(id, version), search(query, filters), getBatch(id).
LearningEngine.evaluate(question, response, assistance), reduce(state, event, confirmedTime), getGateBlockers(snapshot).
AttemptRepository.enqueue(event), syncPending(), getSyncStatus().
SessionPlanner.buildToday(snapshot, budget), buildTonight(snapshot, sessionIds).
ProgressRepository.confirmGate(expectedRevision), exportData(), deleteUserData().
These can be TypeScript modules over Firebase SDK; no custom HTTP API required. Network failure produces retryable results, not successful gates. Export/delete errors must be visible.

## Third-party materials and APIs

No verified public DW/vhs/Goethe/SCHUBERT learner-results API is available in this research. Do not assume one exists; research absence is not proof of impossibility. No hidden endpoint reverse engineering or credential sharing planned. Webhooks only work when a provider voluntarily emits supported events. Browser same-origin restrictions prevent reading another website's quiz results by framing it. Do not proxy around restrictions.

Core single-tab requirement means all essential entry explanations and quizzes are original or licensed and local. Reference drawers show our own summaries plus citations. Optional source link navigates same tab with session already saved; Back restores it. External navigation is never needed to finish learning. Embedding permitted video could be considered later, per resource, but no provider iframe is a dependency.

Audio: SpeechSynthesis language de-DE with user-triggered playback and voiceschanged handling. Prefer available local German voice; show absence honestly. Browser/OS/network voice availability differs. No scraped pronunciation recordings. A mandatory listening facet requires licensed reliable audio; optional listening does not block text-based checkpoints in MVP. No microphone permission requested.

## Deployment runbook

1. Create separate dev/staging/prod Firebase projects; select appropriate EU Firestore region after verifying availability and data-processing requirements. Document irreversibility/impact before creating production database.
2. Enable Google auth; configure authorised domains and sign-in redirect. Owner signs in to staging; securely provision owner UID allowlist.
3. Start with deny-all rules, then deploy tested owner-only rules and necessary indexes. Never use public test mode in production.
4. Configure environment variables for Firebase public config only. Keep service-account publisher credentials in CI secret store or local trusted admin environment.
5. Run content validation, engine tests, rules emulator, build and browser smoke tests. Review generated content manifest/version.
6. Deploy staging Hosting. Verify refresh deep links, sign-in return, offline outbox, account isolation and cross-device gate.
7. Complete pilot and product sign-off, then deploy production. Custom domain optional; use provided HTTPS Hosting URL initially.
8. Enable service worker only after update/resume tests. Do not activate a new corpus while an old-version question is unanswered; finish/suspend and migrate explicitly.
9. Monitor quotas and sync failures. No automated billing upgrade. Maintain a content rollback and prior Hosting release.

## Privacy, export and recovery

Store only account UID/email as needed, settings and learning data; no microphone, contacts, location or advertising analytics. Export JSON including attempts, entries referenced, facet state, policies, corpus version and UTC timestamps; CSV progress summary optional. Restore must validate versions/schema, deduplicate IDs and recompute derived state; not an MVP public import feature. Export locally through an authenticated session.

Delete: explicit confirmation -> freeze new writes -> delete all user subcollections in bounded batches (deleting parent does not delete subcollections) -> local outbox/cache purge -> delete Auth user (reauthenticate if necessary). Report partial failure and resume safely; never announce complete deletion while documents remain. Keep no private log payloads. Backups: user export and code/content in repository; scheduled managed backup is not assumed free.

App policy changes and content corrections require migrations. Fixing a wrong answer invalidates affected evidence explicitly and explains why; retain original event version. Do not silently relock thousands of unrelated entries. Rollback UI/content compatibility and schema migration tests are release requirements.


---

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


---

# QA and acceptance criteria

## Release-blocking learning tests

AC01: 99/100 entries fully certified, one failed article -> next batch locked with exact word/facet shown.
AC02: all meanings correct but one required verb auxiliary missing -> locked.
AC03: first and immediate repeated correct answers -> awaiting_delay, no certification.
AC04: next Berlin day but <20 hours -> not eligible; >=20 hours but same Berlin date -> not eligible.
AC05: different session + eligible date/time + new prompt + unassisted correct -> facet certified.
AC06: hint, reveal, answer-bearing audio or source -> practice only. Umlaut keyboard alone does not count as hint.
AC07: failed delayed check -> clear qualifying chain, schedule repair; historical exposure remains.
AC08: older certified word becomes due -> further introductions/advancement blocked until due checks cleared. Historical highest batch preserved.
AC09: 45 minutes/streak/points/100 viewed -> no advancement without facet evidence.
AC10: all batch facets certified, older reviews cleared, online sync confirmed -> exactly one next batch unlocked.
AC11: dictionary includes future words; browse never auto-introduces or passes them.
AC12: no-plural/plural-only/impersonal/separable/reflexive cases use applicability metadata and accepted forms correctly.
AC13: no clock/timezone change can accidentally accelerate eligibility in normal UI; refresh/reconnect recomputes from confirmed timestamps. Tamper resistance limitation documented.

## Persistence and security tests

AC14: repeated eventId/retry/reload -> one event and one state transition.
AC15: simultaneous devices updating same word -> no lost attempt; transaction retry uses current state.
AC16: offline correct answers -> visible local status, no gate; sync replays safely and updates confirmed evidence.
AC17: two devices try same gate while review fails -> transaction contention re-evaluates; no duplicate advancement.
AC18: unauthenticated/other UID access denied in emulator; immutable attempt updates rejected; oversized/malformed data rejected.
AC19: sign-out/account switch clears private cache/outbox; interrupted deletion reports exact remaining stage.
AC20: expired auth/quota/network failure never loses local answer or displays confirmed success.
AC21: content update during session preserves old question version; migration invalidates only affected evidence.
AC22: export includes versions and complete confirmed record, clearly labelled pending local events if any.

## UX/accessibility tests

AC23: complete main session/bedtime/references without mandatory external navigation or microphone.
AC24: browser Back, refresh on deep route and sign-in redirect restore intended state.
AC25: timer pauses hidden/idle and never controls word gate; bedtime selection explains priorities and shows remaining backlog.
AC26: keyboard/screen reader/320px/200% zoom/reduced motion checks pass; labels and icons accompany status colours.
AC27: unavailable voice does not fake audio completion; speech never reveals active recall answer silently.
AC28: English ambiguous synonym, umlaut, ß, noun capitalisation and alternate plural cases have explicit normalisation tests.
AC29: final batch milestone says checkpoint completion, never permanent retention or exam pass.

## Content acceptance

100 reviewed entries needed for pilot; 2,500 for full corpus release. Each production entry has applicable morphology, required facets, original/licensed explanation, fact/rule sources, reviewer and version. Validate no double-counted forms, no unsupported sense, no missing answer variant. All imported material has item-level rights decision. References open exact relevant section when possible. Full 25-batch manifest references every entry once.

## Performance targets (proposed)

On representative mid-range phone, cached search <150ms for 2,500 entries; local answer feedback <100ms; no network needed for the feedback itself. Online confirmed save p95 <2s under normal connection, with pending label otherwise. Initial page usable <3s under defined mobile test profile, measured not assumed. Queue of 1,000 pending attempts syncs without duplicate state or blocking UI; benchmark quota use. Avoid unbounded real-time listeners and reading all attempts on every launch.

## Pilot protocol

Seven calendar days after 100 reviewed entries and technical readiness. Observe completion/resume, actual words introduced, assisted vs unassisted accuracy, 20h recall, queue growth, morphology pain points and content errors. Do not grade pilot success by speed or 100/day completion. Keep proposed mastery settings fixed during pilot; record version if changed. Need product acceptance on pace, lock clarity, review load and one-tab usability before expanding corpus. A seven-day pilot cannot validate long-term retention; follow-up at 14 and 30 days.

## Test implementation

Unit/property tests for deterministic reducer, scheduler, normalisation and gate invariants; content validator tests with deliberate bad fixtures; Firestore emulator rules/transaction integration tests; browser end-to-end flows for sign-in stub, sync, gate, offline, bedtime and route recovery. Manual real-browser sign-in and voice testing in staging. Production credentials never used in CI fixtures.


---

# Roadmap, responsibilities and open decisions

Milestones are ordered by dependency rather than invented delivery dates. Team estimates and exam deadline remain unknown. Content review and development proceed as independent workstreams, but publication waits for both.

## Milestones

M0 — Product freeze: approve central use case, name/theme proposal, batch/gate policy and privacy boundaries. Owner: product lead with Zain. Output: signed decision log; no live deployment.
M1 — Proof of feasibility: stage Google sign-in, one-tab routes, single-word transaction, offline queue and two-device gate test. Owner: developer. Exit: failure cases do not lose progress; Spark service choices validated.
M2 — Content foundation: define exact sense/facet schema, rights register, reviewer workflow and 100-entry manifest. Owner: German content editor. Exit: every pilot item reviewed, sourced and answer-complete.
M3 — Core vertical slice: implement Today -> word -> quiz -> feedback -> saved facet -> delayed gate -> Tonight. Owner: frontend/engine developer. Exit: AC01–AC17 demonstrated on small fixtures, then reviewed 100.
M4 — Usability/accessibility: search, dictionary detail, progress filters, reasons for locks, design tokens and original logo assets. Owner: product designer + developer. Exit: one-tab device/accessibility tests.
M5 — Seven-day pilot: collect evidence and fix content/UX defects; retain 14/30-day follow-up. Owner: Zain + product/editor. Exit: user understands every count and no premature advancement.
M6 — Corpus expansion: reviewed releases in batches, preserving IDs and version migrations. Owner: editor; developer maintains validation. Exit: 2,500 released, all sources/rights accounted for.
M7 — Optional additions: licensed audio, reminders, supporting telc tasks, richer grammar references. Owner: product. Exit: separately approved scope/cost with no weakened vocabulary gate.

## Risks and mitigations

100/day vs exhaustive recall: keep target as exposure ceiling, never hide backlog; measure pilot load.
Strict gate stalls progression: display blocker, timed eligibility and targeted practice; do not silently relax requirements.
Review load grows: prioritise due facets and pause introductions; make remaining queue visible.
Incorrect/ambiguous content: qualified editorial approval, finite accepted answers, report/correction pipeline.
Third-party rights/integration gaps: original local content, verified licensed imports and sources as references; no dependency on unverified APIs.
Offline/cross-device conflicts: idempotent events, transactions and gate revision; online-only advancement.
Cost/quotas: Spark-first subset, bounded reads, no automatic paid upgrade; reevaluate at production.
Private client scoring tamperability: disclose personal-study trust model; server verification only if scope changes.
Brand collision: working title only; naming clearance before public release.
No mic: no pronunciation score or speaking-readiness claim; optional future human practice.
Content labour underestimated: corpus completion is a separate deliverable, not generated-and-published automatically.

## Remaining decisions

Brand approval (Wortanker/name/theme/logo concept); exact final word list; editorial reviewer; threshold and review settings after pilot; exam target month; whether broad A1 refresh is preferred despite prior A2 classes; deployment account owner/region; public vs owner-only future access; licensed audio budget; optional reminders and delivery channel. None should be silently presented as confirmed. Default owner-only, no payment, no outbound reminders.

## Handoff definition of ready

Engine requirements, UX routes, data shapes, architecture/trust boundary, content process, diagrams and acceptance scenarios are documented. Ready for developer estimation and first vertical-slice implementation. Not ready for a public '2,500 verified words' claim: full corpus, rights clearance, actual logo, running service, QA execution and user approval remain work.


---

# Sources, research and verification register

Research date: 29 December 2026. Primary official pages below informed the plan. No paid book was read in full, no provider account/API was connected, and no integration was proven operational. Some live interactive course pages could not be inspected with the search tool; do not mistake source descriptions for complete lesson-level mapping. Product thresholds, roadmap and design tokens are proposals, not source claims.

S01 — Goethe B1 word list: https://www.goethe.de/pro/relaunch/prf/de/Goethe-Zertifikat_B1_Wortliste.pdf — introduction describes about 2,400 lexical units and says the list is a reference rather than a teaching course. Scope reference; no wholesale copy approval claimed.
S02 — telc Deutsch B1: https://www.telc.net/sprachpruefungen/deutsch/zertifikat-deutsch-telc-deutsch-b1/ — exam components and free practice test/audio. Use exact general B1 exam, not similarly named A2·B1, DTZ, Beruf or Schule formats.
S03 — DW Nicos Weg official brochure: https://static.dw.com/downloads/68633398/24-6488_DK_Broschuere_DINA5_de_PANGEA%20Digital.pdf — A1–B1 and available materials. Official search-resolved URL may encode the space differently; verify final URL during content entry.
S04 — DW official workbook: https://static.dw.com/downloads/60009272/nicos-weg-a1-b1-arbeitsbuch.pdf — 19 thematic units per level and activity index; not a licensed app content package.
S05 — vhs rights statement: https://www.vhs-lernportal.de/wws/impressum.php — educational usage allowed for exclusive DVV rights; exceptions apply; commercial use disallowed there. Obtain specific clarification before republishing uncertain resources.
S06 — SCHUBERT usage terms: https://www.schubert-verlag.de/aufgaben/nutzung.htm — free own study, links permitted; incorporation into own collections/websites prohibited.
S07 — Goethe Deutsch für dich: https://www.goethe.de/prj/dfd/de/home.cfm — free exercises. Search retrieval described current offering; live page open failed, so verify individual activity/access behaviour before optional use.
S08 — Hueber Schritte plus Neu: https://www.hueber.de/reihe/schritte-plus-neu — A1–B1 course and exam orientation. Reference option, not required purchase.
S09 — SCHUBERT grammar series: https://www.schubert-verlag.de/abc-grammatik.php — A-Grammatik A1–A2, B-Grammatik B1–B2; A has English support. Exact rule locators still required for production explanations.
S10 — Browser same-origin policy: https://developer.mozilla.org/en-US/docs/Web/Security/Defenses/Same-origin_policy — explains cross-origin read constraints, not evidence a particular provider forbids all embeds.
S11 — Apps Script web apps: https://developers.google.com/apps-script/guides/web — hosted UI and GET/POST options. Explored alternative, not selected baseline.
S12 — Apps Script triggers: https://developers.google.com/apps-script/guides/triggers/installable — scheduled execution and approximate timing. No reminder set up.
S13 — Apps Script quotas: https://developers.google.com/apps-script/guides/services/quotas — constraints for optional future automation.
S14 — Firebase Google auth: https://firebase.google.com/docs/auth/web/google-signin — supported sign-in flow; mobile redirect and domain config need testing.
S15 — Firestore transactions: https://firebase.google.com/docs/firestore/manage-data/transactions — atomic operations, retries and offline limitations. Engine transaction design still needs implementation tests.
S16 — Firestore rules: https://firebase.google.com/docs/firestore/security/get-started — security-rules foundation. Does not make client-computed scores authoritative.
S17 — Firebase pricing plans: https://firebase.google.com/docs/projects/billing/firebase-pricing-plans — Spark/Blaze distinction; verify current service quotas/requirements before launch.
S18 — Hosting configuration: https://firebase.google.com/docs/hosting/full-config — SPA rewrites, static hosting config.
S19 — Speech synthesis: https://developer.mozilla.org/en-US/docs/Web/API/SpeechSynthesis — browser API; voice availability/quality and offline support vary.
S20 — Wiktionary copyrights: https://en.wiktionary.org/wiki/Wiktionary:Copyrights — candidate text reuse under applicable licences; respect attribution, share-alike and media/source exceptions. Verify terms of the exact language edition and revision used.

## How to cite in product

A learner sees source title, specific section/page/entry, a concise original explanation, access date and link. Store licensing separately from linguistic justification: a citation does not grant copying permission. Do not claim endorsement by Goethe, telc, DW, vhs or SCHUBERT. No source-specific grammar rule is production-approved by this register alone.


---

# Diagrams

Source diagrams are also supplied as editable Mermaid files. These describe the proposed implementation, not running services.

## 01 Daily Sequence

```mermaid
sequenceDiagram
    actor Z as Zain
    participant U as Website
    participant E as Learning engine
    participant L as Local outbox
    participant D as Firestore
    Z->>U: Open Today and sign in
    U->>D: Read confirmed progress
    D-->>U: Current state and due facets
    U->>E: Build session within active batch
    E-->>U: Review and learning questions
    Z->>U: Answer question
    U->>E: Evaluate answer and assistance
    E-->>U: Feedback, explanation and source
    U->>L: Persist attempt with unique ID
    alt Online
        L->>D: Transaction, deduplicate and reduce state
        D-->>U: Confirmed evidence and revision
    else Offline
        L-->>U: Pending sync, no advancement
    end
    Z->>U: Request next batch
    U->>D: Validate current gate transaction
    alt Every required check passed and no older due reviews
        D-->>U: Record next batch opened
    else Any blocker remains
        D-->>U: Exact words, facets or delay blocking gate
    end
    U->>E: Build bedtime selection from results
    E-->>U: Priority set with selection reasons
```

## 02 Facet State

```mermaid
stateDiagram-v2
    [*] --> NotStarted
    NotStarted --> Learning: Entry introduced
    Learning --> AwaitingDelay: First unassisted pass
    Learning --> NeedsPractice: Wrong or revealed
    NeedsPractice --> AwaitingDelay: New first unassisted pass
    AwaitingDelay --> AwaitingDelay: Correct but delay not eligible
    AwaitingDelay --> NeedsPractice: Wrong or revealed
    AwaitingDelay --> Certified: Eligible delayed pass
    Certified --> ReviewDue: Due time reached
    ReviewDue --> Certified: Unassisted review pass
    ReviewDue --> NeedsPractice: Wrong or revealed
```

## 03 Architecture

```mermaid
flowchart TD
    H["Firebase Hosting: versioned app and content"] --> U["Single-tab website"]
    U --> A["Google sign-in through Firebase Auth"]
    U --> E["Pure learning engine"]
    E --> L["IndexedDB outbox"]
    L --> D["Firestore transactions and owner-only rules"]
    D --> U
    C["Reviewed content repository"] --> H
    R["Official sources and licensed references"] --> C
```

## 04 Content Release

```mermaid
flowchart TD
    W["Select headwords and senses"] --> F["Verify facts and write original explanations"]
    F --> P["Record sources and permissions"]
    P --> V["Validate schema and accepted answers"]
    V --> R["German-language reviewer"]
    R --> Q{"Approved?"}
    Q -->|No| F
    Q -->|Yes| M["Versioned content manifest"]
    M --> S["Staging and pilot checks"]
    S --> B{"Release accepted?"}
    B -->|No| F
    B -->|Yes| D["Production content release"]
```