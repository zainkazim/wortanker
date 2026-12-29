# Feature: Levels, roadmap and clearer wording

**Status**: built, 2026-12-29. **Asked for by the owner**: explain the app at the start, let learners pick A1, A2, B1 or B2, show a roadmap at startup, 60% words and 40% grammar, words split by level and difficulty.

## Requirements

- **FR-101** A new learner first sees what the app does, why to use it and how the plan works, then picks a level from sample words.
- **FR-102** Any level can be started or left at any time. No result is lost. Words already started still come back; words never started in another level do not block.
- **FR-103** The app opens on a roadmap: levels, stages, stops of ten words, and grammar lessons, each with its state.
- **FR-104** Every word has 1 to 10 difficulty points with reasons. A stage runs from easy to hard.
- **FR-105** Each stage asks about 60% words and 40% grammar (36% to 40% grammar in the stages written so far). A round keeps the same split while both kinds are waiting.
- **FR-106** The screens say stage, question and finished. They do not say batch, check or certified.

## Word plan

| Level | Stages | Words | Total | Ready |
|---|---|---|---|---|
| A1 Harbour | 1–6 | 600 | 600 | 600 |
| A2 Coast | 7–13 | 700 | 1,300 | 700 |
| B1 Open sea | 14–25 | 1,200 | 2,500 | 1,200 |
| B2 Deep water | 26–40 | 1,500 | 4,000 | 100 |

## Difficulty points

Start: A1 1, A2 2, B1 3, B2 4. Then:

| Points | For |
|---|---|
| +1 each | article with no rule, plural that changes a vowel, irregular er form, irregular participle, separable verb, sich, past with sein, fixed case, word order change, 12 letters or more, looks like another English word |
| +2 each | noun that changes with the case, genitive or two-way preposition, verb moves to the end |

Easy is 1–2, medium 3–4, hard 5 or more. Rules: `content/difficulty.ts`. `node scripts/mix.ts` prints the result for each stage.

## Decisions

- **What must be passed changed** (policy `gate-v2-proposed`): "word in a sentence" was added for every word. Predictable present forms, and comparative and superlative forms, are no longer asked word by word; lessons teach them. This is how the 60/40 split is reached.
- The two-day rule and the locked next stage are unchanged.
- Levels are self-chosen. There is no placement test.
