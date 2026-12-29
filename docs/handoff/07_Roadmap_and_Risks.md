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
