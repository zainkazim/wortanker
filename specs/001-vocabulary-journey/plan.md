# Implementation Plan: Wortanker vocabulary journey

**Branch**: `001-vocabulary-journey` | **Date**: 2026-12-29 | **Spec**: [spec.md](spec.md)
**Input**: Feature specification from `/specs/001-vocabulary-journey/spec.md`

## Summary

A single-page app around a pure learning engine. Answers go to a local outbox, then to a `ProgressStore` that applies the engine's reducer in a transaction. Two stores share one contract: `LocalStore` (IndexedDB, usable now) and `FirestoreStore` (account sync, needs a Firebase project).

## Technical Context

**Language/Version**: TypeScript 7 on Node 24 (tooling)
**Primary Dependencies**: React 19, React Router 8, Vite 8, Firebase 13, idb 8, vite-plugin-pwa 2
**Storage**: IndexedDB (outbox, local store, drafts); Cloud Firestore in Firebase mode; static versioned JSON for content
**Testing**: Vitest + fast-check, fake-indexeddb, Firestore emulator, Playwright + axe
**Target Platform**: Chrome, Edge, Android Chrome, iOS Safari; 320 px upward
**Project Type**: Static web app, no custom backend
**Performance Goals**: Feedback <100 ms; search of 2,500 words <150 ms; confirmed save p95 <2 s
**Constraints**: Spark plan, one tab, offline answers, no microphone or tracking
**Scale/Scope**: 1 learner, 2,500 words, about 11,000 checks, 10 routes

## Constitution Check

| Principle | How the design meets it | Result |
|---|---|---|
| I Gate | One `getGateBlockers`, used by the UI and inside the store transaction | PASS |
| II Honest status | Draft banner, pending label, separate counts | PASS |
| III Pure engine | `src/engine` imports nothing outside itself | PASS |
| IV Tests first | AC map in `quickstart.md` | PASS |
| V No loss | Outbox first; event ID checked inside the transaction | PASS |
| VI Human review | `build:release` fails on unapproved entries | PASS |
| VII One tab, private | No external calls in local mode; owner-only rules | PASS |

## Project Structure

### Documentation (this feature)

```text
specs/001-vocabulary-journey/
├── spec.md  plan.md  research.md  data-model.md  quickstart.md  tasks.md
├── contracts/interfaces.md
└── checklists/requirements.md
```

### Source Code (repository root)

```text
content/            editorial source, schema, source register
scripts/            content build/validate/review, emulator runner
public/content/     generated, versioned JSON
src/engine/         pure rules: time, normalise, questions, evaluate, reducer, gate, planner, progress
src/content/        content loading and search
src/data/           store contract, local store, Firestore store, outbox sync
src/app/            app state, routing, timer, audio
src/screens/  src/ui/
tests/unit/  tests/rules/  tests/e2e/
firestore.rules  firebase.json
```

**Structure Decision**: One package. The engine boundary is enforced by a test that rejects outside imports.

## Milestones and sprints

| Sprint | Brief milestone | Outcome |
|---|---|---|
| S1 | M3 | Engine with all learning rules tested |
| S2 | M2 | Schema, validator, 100 draft words, review workflow |
| S3 | M1 | Outbox, local store, Firestore store, security rules |
| S4 | M3 | Today → word → question → feedback → gate → Tonight |
| S5 | M4 | Dictionary, progress, journey, settings, accessibility |
| S6 | M4/M5 | Export, deletion, offline shell, end-to-end tests |
| Owner | M0, M2, M5–M7 | Brand approval, language review, Firebase project, pilot, growth to 2,500 |

## Complexity Tracking

| Violation | Why Needed | Simpler Alternative Rejected Because |
|-----------|------------|-------------------------------------|
| Two progress stores | App must run before an account exists | Firebase-only leaves nothing usable or testable today |
