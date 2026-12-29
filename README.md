# Wortanker

A German pocket dictionary with a fixed word list and strict recall. Start at A1, A2, B1 or B2. A word is finished only when you get it right on two different days.

**State (29 December 2026):** working app with all of A1, A2 and B1 (2,500 words) and the first 100 words of B2, plus 130 grammar lessons, stored in your browser. It is a draft: word forms are compared with German Wiktionary, but no German teacher has checked it.

**Try it:** https://zainkazim.github.io/wortanker/ (draft; your progress stays in your own browser). On an iPhone, open it in Safari and choose Share, then Add to Home Screen. Found a mistake in the German? Please open an issue.

## Use it on your computer

```sh
npm install
npm start        # then open http://localhost:4173
```

Always use the same address and browser: progress is stored there. Save a backup from Settings now and then; the same file moves your progress to another device.

## Develop

| Command | What it does |
|---|---|
| `npm run dev` | Development server (separate progress from `npm start`) |
| `npm test` | Rules, content and data tests |
| `npm run test:rules` | Security rules on the Firestore emulator (needs Java 25) |
| `npm run test:e2e` | Browser tests in Chrome |
| `node scripts/check-stages.ts` | Counts words and lessons in each stage, and finds repeats |
| `npm run content:factcheck` | Compares word forms with German Wiktionary |
| `npm run deploy:pages` | Publishes the draft app to GitHub Pages |
| `npm run build:release` | Release build; fails until every word is approved |

## Where things are

- `specs/001-vocabulary-journey/`: Spec Kit spec, plan, tasks and **status**
- `specs/003-iphone-app/`: iPhone app now, Flutter plan
- `specs/002-levels-and-roadmap/`: levels, difficulty points, 60/40 split
- `.specify/memory/constitution.md`: rules the project must keep
- `src/engine/`: all learning rules, with no storage or UI
- `content/`: word list source. How to review it: `docs/content-review.md`
- `docs/deploy.md`: Firebase setup
- `docs/handoff/`: the original brief
