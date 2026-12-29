# Wortanker

A German pocket dictionary with a fixed word list and strict recall. The next batch opens only when every required check has been passed on two separate days.

**State (29 December 2026):** working app with 100 draft words, stored in your browser. Not deployed. The words still need a German-language reviewer.

## Use it

```sh
npm install
npm start        # then open http://localhost:4173
```

Always use the same address and browser: progress is stored there. Export a copy from Settings now and then.

## Develop

| Command | What it does |
|---|---|
| `npm run dev` | Development server (separate progress from `npm start`) |
| `npm test` | Rules, content and data tests |
| `npm run test:rules` | Security rules on the Firestore emulator (needs Java 25) |
| `npm run test:e2e` | Browser tests in Chrome |
| `npm run content:factcheck` | Compares word forms with German Wiktionary |
| `npm run build:release` | Release build; fails until every word is approved |

## Where things are

- `specs/001-vocabulary-journey/`: Spec Kit spec, plan, tasks and **status**
- `.specify/memory/constitution.md`: rules the project must keep
- `src/engine/`: all learning rules, with no storage or UI
- `content/`: word list source. How to review it: `docs/content-review.md`
- `docs/deploy.md`: Firebase setup
- `docs/handoff/`: the original brief
