# Wortanker

Read `.specify/memory/constitution.md` first, then `specs/001-vocabulary-journey/status.md` and `tasks.md`.

- Learning rules live only in `src/engine` (pure: no clock, storage, network or React). Change a rule there, with a test and a new `POLICY.version`.
- Never weaken the gate, approve content, or mark a `BLOCKED` task done. Those need the owner.
- After editing `content/`, run `content:validate`, `content:factcheck` and `content:build`. `public/content` is generated.
- Before calling work finished: `npm test`, `npm run test:rules`, `npm run test:e2e`, `npm run typecheck`.
- Course handouts and slides in the parent folder guide topics only. Do not copy them into the app.
