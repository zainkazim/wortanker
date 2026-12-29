# Status: 2026-12-29

## Milestones

| Brief | State |
|---|---|
| M0 Product freeze | **Owner**: name, colours, logo concept and thresholds are still proposals |
| M1 Feasibility | Code done and tested on the Firestore emulator. **Owner**: real Google sign-in and staging |
| M2 Content foundation | Schema, validator, review workflow and 100 drafts done. **Owner**: language review |
| M3 Core slice | Done |
| M4 Usability | Done, except manual device checks. Logo is a draft |
| M5 Pilot | Not started; needs M1 and M2 |
| M6 Growth to 2,500 | Not started; follows the pilot |

## Analyze and converge

Every requirement FR-001 to FR-018 has code, and every criterion AC01 to AC29 has an automated test or a manual step in `docs/deploy.md`. No open code tasks remain in `tasks.md`; T047–T052 need the owner.

Problems found while building, all fixed:
- Two devices saving at once could get "permission denied" from the rules instead of a retry.
- A fast double click could have doubled an answer or skipped a question.
- The page heading took keyboard focus from the first button of a round.
- Words without a forms table were labelled as verified.
- Offline in account mode, ending a session could wait forever for the server.

## Not verified

- Google sign-in with a real account, iOS Safari, screen reader, German voice quality
- Two targets from the brief: confirmed save under 2 s (p95) and first use under 3 s on a phone. Both need staging.
- The language itself. The automatic check covers forms of 90 words, not meanings, sentences or prompts.
- Rule notes have no page-level reference yet; the reviewer should add them.

## Choices that differ from the brief or fill a gap

- Local mode, so the app is usable before a Firebase account exists. It trusts this device's clock.
- Modal verbs have no participle check.
- Backups can be restored in local mode (added with spec 003).
