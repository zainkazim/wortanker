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
