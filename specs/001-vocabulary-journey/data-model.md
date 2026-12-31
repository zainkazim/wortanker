# Data model

## Content (static, versioned)

`/content/current.json` → `{ corpusVersion }`
`/content/{version}/manifest.json` → versions, status, policy version, batches (`id`, `title`, `file`, `entryIds`), planned totals, `changes[]`
`/content/{version}/batch-NN.json` → entries

**Entry** = brief schema plus:
- `forms`: `comparative`, `superlative`, `governs`
- `assessment`: `clueEn`, `acceptedDe[]`, `acceptedEn[]`, `distractorsEn[]` (≥3), `cloze {de, en, accepted[]}`, `acceptedForms {facetId: []}`, `usage[]` (≥2 when `usage` is required)

**Facet IDs**: `headword meaning article plural present_du present_er participle auxiliary preteritum comparative superlative usage`

## Progress

**FacetState**: `status` (`learning | needs_practice | awaiting_delay | certified`), `firstPass {at, sessionId, templateId}?`, `certifiedAt?`, `reviewStep`, `dueAt?`, `lastError?`, `lastSuccessAt?`, `lastTemplateId?`, `contentVersion`, `policyVersion`. Absent = `not_started`. `review_due` is derived.

**WordState**: `entryId`, `batchId`, `introducedAt`, `facets`, `revision`

**Attempt** (immutable): `eventId`, `seq`, `entryId`, `facetId`, `templateId`, `sessionId`, `deviceId`, `outcome`, `assistance[]`, `answer` (≤200 chars), `observedAt`, `confirmedAt`, `contentVersion`, `policyVersion`

**UserState**: `introducedThrough`, `corpusVersion`, `policyVersion`, `gateRevision`, `settings`, `tough?` (entry IDs, the next to practise first), `deleting?`

**Session**, **TonightSet**, **GateReceipt**, **ContentReport**: see `src/engine/types.ts`

## Transitions

| From | Event | To |
|---|---|---|
| any uncertified | wrong or revealed | needs_practice, chain cleared |
| learning, needs_practice | unassisted correct | awaiting_delay |
| awaiting_delay | correct and eligible | certified, due +3 days |
| awaiting_delay | correct, not eligible | unchanged |
| certified and due | unassisted correct | certified, next interval |
| certified and due | wrong or revealed | needs_practice, stage zero |
| certified, not due | any | status unchanged; mistakes logged |
| waiting for delay, or certified and due | correct with the tip | needs_practice, chain cleared |
| any other | assisted correct, near miss | unchanged |

## Firestore paths

`users/{uid}` and subcollections `words`, `attempts`, `sessions`, `tonight`, `gates`, `reports`, `meta`
