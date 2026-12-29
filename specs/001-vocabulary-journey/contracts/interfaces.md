# Internal contracts

- `AuthGateway`: `restore()`, `signIn()`, `signOut()`, `deleteAccount()`
- `ContentRepository`: `load()`, `entry(id)`, `batch(id)`, `search(query, filters)`
- Engine: `evaluate(question, response)`, `reduceFacet(state, event, confirmedAt)`, `getGateBlockers(snapshot, corpus, now, pending)`, `planRound(...)`, `planTonight(...)`
- `ProgressStore`: `load()`, `commitAttempt(event)`, `introduce(entryId)`, `confirmGate()`, `migrate(changes)`, `saveSession()`, `saveTonight()`, `saveSettings()`, `report()`, `exportAll()`, `deleteAll(onStage)`
- `Outbox`: `enqueue(event)`, `drain(store)`, `pending()`

Rules: `commitAttempt` is idempotent by `eventId`. `confirmGate` returns a receipt or the blockers, never both. A retryable failure rejects and leaves the outbox unchanged.
