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
