# Research and decisions

| # | Decision | Rationale | Alternatives considered |
|---|---|---|---|
| 1 | Reducer takes `confirmedAt` as an argument | Same code in tests, IndexedDB and Firestore; replay gives the same result | Reading the clock inside the reducer: untestable |
| 2 | Firestore time = client clock + measured server offset; rules reject values more than 2 minutes from `request.time` | A transaction cannot read its own `serverTimestamp()` | Cloud Function: outside Spark scope |
| 3 | Rules also refuse a first certification under 20 h | Cheap server check of the main rule | Full rule re-evaluation: not possible in rules |
| 4 | Berlin dates via `Intl.DateTimeFormat` with `Europe/Berlin` | Handles daylight saving with no dependency | Date library: extra weight |
| 5 | `review_due` is derived from `dueAt` | No background job needed | Stored status: goes stale |
| 6 | A word is introduced one at a time inside the open batch | Matches "new entries within the current batch" and lets reviews pause new words | Whole batch at once: hides the backlog |
| 7 | Two templates per check, IDs stored on the state | Needed to prove the second prompt differed | Random wording: cannot be verified |
| 8 | Editorial schema extended with `assessment` | The brief says accepted answers must be added before implementation | Separate file: drifts from entries |
| 9 | Gate reads only introduced entries, in one transaction | Correct first; reads grow with progress and stay bounded | Summary documents: later optimisation |
| 10 | Firestore SDK uses memory cache | Avoids a second offline write queue | Persistent cache: last-write-wins risk |
| 11 | Service worker updates only on the learner's click | Protects an open question | Auto-update: may swap content mid-question |

Errors found in the inputs: the handout "Helpful Material for articles" lists *schicken* and *geben* as dative-only verbs. They take a dative person and an accusative thing, so they are not taught as dative-only here.
