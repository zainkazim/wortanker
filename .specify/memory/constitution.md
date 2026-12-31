# Wortanker Constitution

## Core Principles

### I. Learning comes first, and recall decides what is learned
One word is one thing to learn, with its article and forms, and has one open question at a time. A word is learned when it was written right on two different days. The next stage opens when everything in it was seen and 80% is learned. Reviews of older words never hold the learner back. No timer, streak, view count or manual "I know it" marks a word as learned.

### II. Honest status
The UI MUST never present exposure as mastery, a local answer as confirmed, a batch checkpoint as permanent retention, or draft content as reviewed. Counts that overlap MUST NOT be summed.

### III. Pure engine, thin edges
Evaluation, reduction, scheduling, gating and session planning are pure, deterministic TypeScript in `src/engine` with no React, storage, network or clock access. Time is always an argument.

### IV. Tests first for learning rules
Every acceptance criterion AC01–AC29 maps to an automated test or to a named manual check. Engine tests are written with or before the behaviour. A failing test is reported, never deleted to pass.

### V. No lost or doubled answers
Every answer is stored locally under a unique event ID before any network call. Replays are idempotent. Concurrent devices are serialised by transactions, never by last-write-wins.

### VI. Content is reviewed by a person
AI may draft entries but MUST NOT approve them. Release builds fail unless every entry carries a named reviewer, date and fact source. Third-party text, exercises and audio are not copied without an item-level rights decision.

### VII. One tab, accessible, private
Core study needs no external site, microphone, tracker or paid service. Screens target WCAG 2.2 AA, work at 320 px and by keyboard alone. Learning data is visible only to its owner, and can be exported and deleted.

## Constraints

- React + TypeScript + Vite; Firebase Auth, Firestore and classic Hosting on Spark. No Cloud Functions, no billing upgrade.
- Exact dependency versions are held by the committed lockfile.
- Course handouts and textbook slides in the parent folder guide topic choice only; they are never bundled.

## Workflow and quality gates

1. Spec Kit order: constitution → specify → clarify → plan → tasks → analyze → implement → converge.
2. A milestone closes only when its tests pass and `tasks.md` reflects reality. Work needing a person or an account stays unchecked, labelled `BLOCKED`.
3. Deployment, account creation, billing and publication need the owner's explicit approval.

## Governance

This constitution outranks other project documents. Changes need a version bump, a reason, and a check of dependent specs. MAJOR removes or redefines a principle; MINOR adds one; PATCH clarifies.

**Version**: 2.0.0 | **Ratified**: 2026-12-29 | **Last Amended**: 2026-12-31

**2.0.0:** the owner asked for a faster and simpler way to learn. Under the first rule every form was a test of its own on two days, and any waiting review closed the next stage. In a simulation a stage of 100 words took 78 days at 60 questions a day.
