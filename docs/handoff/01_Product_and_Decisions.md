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
