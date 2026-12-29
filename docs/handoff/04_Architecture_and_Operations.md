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
