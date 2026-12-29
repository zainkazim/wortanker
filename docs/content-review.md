# Reviewing the word list

The words were drafted with AI. The app labels them as drafts until a qualified German speaker approves them.

1. `npm run content:review-sheet` writes `content/review-sheet.csv`. It opens in Excel.
2. For each word the reviewer checks forms, meaning, English prompt, accepted answers, wrong choices, sentences and rule note.
3. They fill in:
   - `status`: `approved` or `rejected`
   - `reviewer`: name
   - `date`: `YYYY-MM-DD`
   - `fact_source_url`: already filled where forms were compared; needed for the other 10 words
   - `comment`: what to change
4. `npm run content:import-review content/review-sheet.csv` reads the decisions. Incomplete rows are listed and skipped.
5. Fix rejected words in `content/batch-01.ts` (A1), `content/stages.ts` (A2 to B2) or `content/grammar.ts`. Any edit cancels that word's approval, so make a new sheet for it.
6. When all are approved, set `status: 'published'` and a new `corpusVersion` in `content/config.ts`, add the version to `history`, and run `npm run build:release`.

## Correcting a published word

Raise `corpusVersion`, add it to `history`, and add a line to `changes` with the last faulty version, the word ID, the affected checks and the reason. Only those checks go back to practice.

## Points to look at first

- Modal verbs have no participle check, because the Perfekt normally uses the infinitive with a second verb.
- *Wort* accepts only *Wörter*; *Worte* belongs to another sense.
- *wohnen* and *leben*, and *Beruf* and *Arbeit*, are close in English. Check that the prompts separate them.
