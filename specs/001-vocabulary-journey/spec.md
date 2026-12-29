# Feature Specification: Wortanker vocabulary journey (MVP)

**Feature Branch**: `001-vocabulary-journey`
**Created**: 2026-12-29
**Status**: Ready for planning
**Input**: `docs/handoff/` (Developer Handoff v1.0) and the learner's A1–A2 course handouts

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Learn and prove words (Priority: P1)

The learner opens Today, meets a few new words, answers short questions, gets a precise correction, and the result is saved. The same check must be passed again on a later day before it counts.

**Why this priority**: This is the product. Everything else supports it.
**Independent Test**: With a small word set, take one word from new to certified across two days.

**Acceptance Scenarios**:
1. **Given** a first correct unassisted answer, **When** it is repeated at once, **Then** the check stays "waiting for delay" (AC03).
2. **Given** a first pass, **When** the next answer is <20 h later or on the same Berlin date, **Then** it is not eligible (AC04).
3. **Given** a first pass, **When** a different prompt is answered correctly, unassisted, in another session, ≥20 h later on another Berlin date, **Then** the check is certified (AC05).
4. **Given** a hint, reveal, or dictionary visit during a question, **When** the answer is correct, **Then** it is practice only (AC06).
5. **Given** a failed delayed check, **Then** the chain clears, repair is scheduled and exposure history remains (AC07).

### User Story 2 - Strict batch gate (Priority: P1)

The learner sees exactly which words and checks block the next batch, and unlocks it only when nothing blocks.

**Why this priority**: The strict gate is the primary invariant in the brief.
**Independent Test**: Seed states around the boundary and check lock, reason and unlock.

**Acceptance Scenarios**:
1. **Given** 99 of 100 words certified and one article failed, **Then** the batch is locked and names that word and check (AC01).
2. **Given** all meanings correct and one auxiliary missing, **Then** locked (AC02).
3. **Given** an older word becomes due, **Then** new words and advancement pause, and the highest batch reached is kept (AC08).
4. **Given** time, streak, points or views only, **Then** no advancement (AC09).
5. **Given** everything certified, clear and confirmed, **Then** exactly one batch opens (AC10).
6. **Given** the last batch passes, **Then** the message says checkpoint completion, not mastery or exam pass (AC29).

### User Story 3 - Answers survive anything (Priority: P1)

Answers are kept through reloads, offline periods and use on two devices.

**Why this priority**: Lost progress would break trust in the gate.
**Independent Test**: Cut the connection, answer, reconnect, replay and compare states.

**Acceptance Scenarios**:
1. **Given** an event is retried or the page reloads, **Then** one event and one state change exist (AC14).
2. **Given** two devices update one word, **Then** no attempt is lost (AC15); two devices at the gate advance once at most (AC17).
3. **Given** offline answers, **Then** they show as pending, never unlock a batch, and gain no elapsed time on sync (AC16).
4. **Given** expired sign-in, quota or network failure, **Then** the answer is kept and not shown as confirmed (AC20).

### User Story 4 - Pocket dictionary (Priority: P2)

The learner searches any published word in German or English and sees forms, meaning, examples, required checks, last mistakes and sources.

**Why this priority**: Core identity of the product, but not needed to prove learning.
**Independent Test**: Search and open words with no study history.

**Acceptance Scenarios**:
1. **Given** a word in a locked batch, **When** it is opened, **Then** it is browse-only and creates no evidence (AC11).
2. **Given** no-plural, plural-only, impersonal, separable or reflexive words, **Then** only applicable forms are shown and tested (AC12).

### User Story 5 - Tonight review (Priority: P2)

Before sleep the learner gets up to 12 words with the reason each was chosen, as a prompt list, study list or quiz.

**Why this priority**: Confirmed requirement R03; depends on story 1.
**Independent Test**: Create mistakes, open Tonight, check order, reasons and backlog count.

**Acceptance Scenarios**:
1. **Given** today's mistakes, **Then** they come first, with reasons and the remaining due count shown (AC25).
2. **Given** list or reveal mode, **Then** no check is passed; no new words are introduced.

### User Story 6 - Honest progress (Priority: P2)

The learner sees exact counts, every mistake, and what is due.

**Why this priority**: R06; reads data produced by stories 1–3.
**Independent Test**: Seed states and compare each count.

**Acceptance Scenarios**:
1. **Given** mixed states, **Then** introduced, recalled, certified and due are separate counts, never summed.
2. **Given** a filter for failed words, **Then** every one is listed.

### User Story 7 - Own my data (Priority: P3)

The learner signs in, exports everything, deletes everything, and can switch account safely.

**Why this priority**: Needed before release, not for the first learning loop.
**Independent Test**: Export, delete, interrupt a delete, switch account.

**Acceptance Scenarios**:
1. **Given** another or no account, **Then** access is refused and saved attempts cannot be changed (AC18).
2. **Given** sign-out, **Then** the private cache is cleared; an interrupted deletion reports its stage (AC19).
3. **Given** an export, **Then** versions, confirmed records and labelled pending events are included (AC22).

### Edge Cases

- Daylight-saving change between passes: hours use UTC, day labels use Berlin (AC13).
- Umlaut, ß, capitals, synonyms and alternate plurals have explicit rules (AC28).
- Missing German voice: text practice continues; nothing is marked as listened (AC27).
- Content corrected mid-session: the open question keeps its version; only affected checks reset (AC21).
- Suspended word: gate shows "content repair pending", with no false pass.
- Nothing is actionable because everything awaits delay: the app says when to return.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: System MUST ship an ordered, versioned word list in batches; target 2,500 words in 25 batches, pilot 100.
- **FR-002**: Each word MUST declare its required checks; only declared checks are tested and gated.
- **FR-003**: System MUST offer at least two different prompts for every required check.
- **FR-004**: System MUST certify a check only per story 1 scenario 3.
- **FR-005**: System MUST schedule reviews 3, 7, 14, 30, then every 30 days after certification.
- **FR-006**: A wrong or revealed answer before certification or on a due review MUST reset the check to stage zero.
- **FR-007**: System MUST label answers with ae/oe/ue/ss spelling as near misses that never pass.
- **FR-008**: System MUST NOT fuzzy-match articles or verb forms.
- **FR-009**: The unlock action MUST re-validate confirmed state in one transaction.
- **FR-010**: System MUST store each answer locally before sending it, and sync in order without duplicates.
- **FR-011**: Study timer MUST count only visible, focused, non-idle (90 s) time and MUST NOT affect the gate.
- **FR-012**: Feedback MUST give the correct form, a plain explanation, its scope and exceptions, an example and sources.
- **FR-013**: Sessions MUST be pausable and resumable, including after refresh, browser Back or sign-in (AC24).
- **FR-014**: Dictionary MUST search German and English, tolerate missing diacritics, and filter by type, level and status.
- **FR-015**: System MUST provide export and a staged, resumable deletion.
- **FR-016**: Release builds MUST fail while any word lacks human approval; preview builds MUST label drafts.
- **FR-017**: Core study MUST work in one tab, with no microphone or external site (AC23).
- **FR-018**: Learners MUST be able to record a content problem with question and content version.

### Key Entities

- **Entry**: headword, type, level, senses, forms, required checks, explanation, sources, review.
- **Check state (facet)**: status, first pass, certification, due time, last error, versions.
- **Attempt**: immutable answer record with assistance, outcome and times.
- **Session / Tonight set / Gate receipt**: study sitting, bedtime selection with reasons, proof of unlock.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: In all tested histories, zero batches unlock with an uncertified required check.
- **SC-002**: 1,000 queued answers sync with zero duplicates or losses.
- **SC-003**: Feedback appears in under 100 ms; search over 2,500 words in under 150 ms.
- **SC-004**: A full session completes by keyboard alone and at 320 px width, with no serious automated accessibility findings (AC26).
- **SC-005**: For any locked batch the learner can name every blocking word and check from the screen.

## Clarifications

### Session 2026-12-29 (resolved with the brief; owner may overrule)

- Q: No Firebase account is authorised. How can the app be used now? → A: A local mode keeps the same engine, queue and gate, with this device as the record. Firebase mode is chosen at build time.
- Q: May unreviewed words be practised? → A: Yes, in preview builds with a visible draft label. Release builds refuse them.
- Q: Does a prior-batch check that was repaired and now awaits its delay pause new words? → A: It blocks advancement, not new words, since there is nothing to act on yet.
- Q: What does a wrong answer on a certified check that is not due do? → A: It is logged as a mistake; the state diagram allows a reset only from due.
- Q: Does a transliterated answer (ae for ä) reset the chain? → A: No. It is practice only.
- Q: What if only batch 1 is published and it passes? → A: Show that all published batches passed and that more are pending; open nothing.

## Assumptions

- One learner and owner; adults; Berlin time by default.
- Name, colours, thresholds and logo concept are the brief's proposals, still open to change.
- Scoring runs on the learner's device, so it is a private record and not tamper-proof.
