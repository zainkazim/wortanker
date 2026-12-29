# Quickstart and validation

```sh
npm install
npm run dev            # local mode, data stays in this browser
npm test               # engine, content, data
npm run test:rules     # Firestore emulator; needs Java 25 (JAVA_HOME or .tools/jre)
npm run test:e2e       # Chrome; builds and serves the app
npm run build          # preview build with draft label
npm run build:release  # fails until every word is reviewed
```

## Acceptance map

| Criteria | Where |
|---|---|
| AC01, AC02, AC08–AC10, AC29 | `tests/unit/gate.test.ts` |
| AC03–AC07, AC13 | `tests/unit/reducer.test.ts` |
| AC12, content acceptance | `tests/unit/content.test.ts` |
| AC14–AC17, AC20 | `tests/unit/data.test.ts`, `tests/rules/firestore.test.ts` |
| AC18, AC19, AC22 | `tests/rules/firestore.test.ts`, `tests/unit/data.test.ts` |
| AC16, AC19–AC21 in account mode | `tests/unit/controller.test.ts` |
| AC21 | `tests/unit/migrate.test.ts` |
| AC25 | `tests/unit/planner.test.ts`, `tests/e2e/` |
| AC28 | `tests/unit/normalise.test.ts` |
| AC11, AC23, AC24, AC26, AC27 | `tests/e2e/` |
| Real Google sign-in, German voice, iOS Safari, screen reader | Manual, on staging |
