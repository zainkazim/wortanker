# Tasks: Wortanker vocabulary journey

**Input**: Design documents from `/specs/001-vocabulary-journey/`
**Tests**: Required by constitution principle IV
**Labels**: `BLOCKED` = needs the owner, a language reviewer or an account

## Phase 1: Setup

- [X] T001 Install dependencies and lockfile in `package.json`
- [X] T002 Configure TypeScript, Vite and Vitest in `tsconfig.json`, `vite.config.ts`, `vitest.config.ts`
- [X] T003 [P] Add ignore file and environment example in `.gitignore`, `.env.example`

## Phase 2: Foundational

- [X] T004 Define domain types and policy in `src/engine/types.ts`, `src/engine/policy.ts`
- [X] T005 [P] Berlin-date and duration helpers in `src/engine/time.ts`
- [X] T006 [P] Extend the schema in `content/entry.schema.json`
- [X] T007 Draft 100 pilot words in `content/batch-01.ts`
- [X] T008 Content validator, builder and review sheet in `scripts/content.ts`
- [X] T009 Content tests with bad fixtures in `tests/unit/content.test.ts`
- [X] T010 Content loading and search in `src/content/repository.ts`

**Checkpoint**: valid content loads; release check fails because review is pending

## Phase 3: User Story 1 - Learn and prove words (P1) 🎯 MVP

**Independent Test**: one word goes from new to certified across two days

- [X] T011 [P] [US1] Normalisation tests in `tests/unit/normalise.test.ts`
- [X] T012 [P] [US1] Reducer and property tests in `tests/unit/reducer.test.ts`
- [X] T013 [US1] Normalisation in `src/engine/normalise.ts`
- [X] T014 [US1] Question templates in `src/engine/questions.ts`
- [X] T015 [US1] Answer evaluation in `src/engine/evaluate.ts`
- [X] T016 [US1] Facet reducer in `src/engine/reducer.ts`
- [X] T017 [US1] Session planner and tests in `src/engine/planner.ts`, `tests/unit/planner.test.ts`
- [X] T018 [US1] Today screen and timer in `src/screens/Today.tsx`, `src/app/useStudyTimer.ts`
- [X] T019 [US1] Practice screen in `src/screens/Practice.tsx`

## Phase 4: User Story 2 - Strict batch gate (P1)

**Independent Test**: boundary states give the right lock, reason and unlock

- [X] T020 [P] [US2] Gate tests in `tests/unit/gate.test.ts`
- [X] T021 [US2] Gate blockers in `src/engine/gate.ts`
- [X] T022 [US2] Journey screen in `src/screens/Journey.tsx`

## Phase 5: User Story 3 - Answers survive anything (P1)

**Independent Test**: offline answers replay once, in order

- [X] T023 [P] [US3] Outbox and store tests in `tests/unit/data.test.ts`
- [X] T024 [US3] Store contract and shared commit logic in `src/data/store.ts`
- [X] T025 [US3] Local store in `src/data/localStore.ts`
- [X] T026 [US3] Outbox and sync in `src/data/outbox.ts`
- [X] T027 [US3] Firestore store in `src/data/firestoreStore.ts`
- [X] T028 [US3] Rules and config in `firestore.rules`, `firebase.json`
- [X] T029 [US3] Emulator tests in `tests/rules/firestore.test.ts`
- [X] T030 [US3] Content migration and tests in `src/engine/migrate.ts`, `tests/unit/migrate.test.ts`

## Phase 6: User Story 4 - Pocket dictionary (P2)

**Independent Test**: search and open words with no history

- [X] T031 [P] [US4] Dictionary screen in `src/screens/Dictionary.tsx`
- [X] T032 [P] [US4] Word screen in `src/screens/Word.tsx`
- [X] T033 [P] [US4] Speech playback in `src/app/speech.ts`

## Phase 7: User Story 5 - Tonight review (P2)

**Independent Test**: mistakes come first, with reasons and backlog

- [X] T034 [US5] Tonight selection in `src/engine/planner.ts`
- [X] T035 [US5] Tonight screen in `src/screens/Tonight.tsx`

## Phase 8: User Story 6 - Honest progress (P2)

**Independent Test**: counts match seeded states

- [X] T036 [US6] Counts and tests in `src/engine/progress.ts`, `tests/unit/progress.test.ts`
- [X] T037 [US6] Progress screen in `src/screens/Progress.tsx`

## Phase 9: User Story 7 - Own my data (P3)

**Independent Test**: export, delete, resume a delete, switch account

- [X] T038 [US7] Auth gateway in `src/data/auth.ts`
- [X] T039 [US7] Login, settings and references in `src/screens/`
- [X] T040 [US7] Export and staged deletion in both stores

## Phase 10: Polish and release readiness

- [X] T041 Design tokens, layout and draft logo in `src/ui/styles.css`, `public/logo.svg`
- [X] T042 Offline shell with user-approved updates in `vite.config.ts`, `src/app/UpdatePrompt.tsx`
- [X] T043 End-to-end, accessibility and 320 px tests in `tests/e2e/`
- [X] T044 Performance checks for search and 1,000-event sync in `tests/unit/performance.test.ts`
- [X] T045 README and deployment runbook in `README.md`, `docs/deploy.md`
- [X] T046 Run analyze and converge; record results in `specs/001-vocabulary-journey/status.md`

## Phase 11: Owner and external work

- [ ] T047 BLOCKED Approve name, colours, logo concept and thresholds (M0)
- [ ] T048 BLOCKED German-language review of 100 pilot words, with sources (M2)
- [ ] T049 BLOCKED Create Firebase projects, choose EU region, enable Google sign-in, set owner UID (M1)
- [ ] T050 BLOCKED Staging checks: real sign-in, two devices, iOS Safari, screen reader, German voice (M1/M4)
- [ ] T051 BLOCKED Seven-day pilot with 14/30-day follow-up (M5)
- [ ] T052 BLOCKED Reviewed growth to 2,500 words (M6)

## Dependencies & Execution Order

Setup → Foundational → US1 → US2 → US3 → (US4, US5, US6 in any order) → US7 → Polish. Phase 11 can start at any time; the pilot needs T048–T050.

**Parallel**: T005/T006; T011/T012; T031/T032/T033.
**MVP**: Phases 1–5.
