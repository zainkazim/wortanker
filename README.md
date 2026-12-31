# Wortanker

German words that stay. You type each word yourself, and it is finished only when you get it right on **two different days**.

**Open it:** https://zainkazim.github.io/wortanker/ · **Guide:** [install and use, 2 pages](docs/how-to-use.pdf)

It is free, needs no account, and works offline on a phone after the first visit.

## Put it on an iPhone
1. Open the link in **Safari** and tap **Share** (under **•••** if you do not see it).
2. Tap **Add to Home Screen**, keep **Open as Web App** on, and tap **Add**.

Without the Share menu: tap **Download the icon** on the first page, open the file in the **Files** app, and install it under **Settings → Profile Downloaded**.

## How you learn

```mermaid
flowchart LR
  A[5 new words] --> B[Answer questions]
  B -- wrong --> B
  B -- right --> C[Wait 20 hours]
  C --> D[Right again]
  D --> E[Finished]
  E --> F[Then its forms, one a day]
  E -- after 3, 7, 14, 30 days --> D
```

| Level | Words | Ready |
|---|---|---|
| A1 | 600 | all |
| A2 | 700 | all |
| B1 | 1,200 | all |
| B2 | 1,500 | first 100 |

Each stage has 100 words and 5 grammar lessons. This is a draft: word forms are compared with German Wiktionary, but no German teacher has checked it. Found a mistake? Please open an issue.

## Why it exists

- **Tapping is not knowing.** Many apps let you pick the right answer. Here you mostly have to remember it.
- **One right answer can be luck.** So a second day is needed.
- **You must come back on the right day.** A PC is often off and a phone is not, so the app moved to the phone.

The full story, with what is still unknown: [why.md](specs/003-iphone-app/why.md).

## How it is built

```mermaid
flowchart LR
  W[Word files] --> C[Checks]
  C --> F[One word list]
  F --> P[App on your phone]
  P <--> S[(Progress on your phone)]
  S <--> B[Backup file]
```

There is no server. React and TypeScript, installed from the browser.

## Run it on a computer

```sh
npm install
npm start        # then open http://localhost:4173
```

| Command | What it does |
|---|---|
| `npm run dev` | Development server |
| `npm test` | Tests for rules, words and data |
| `npm run test:e2e` | Tests in Chrome and Safari's engine |
| `npm run test:rules` | Database rules (needs Java 25) |
| `node scripts/check-stages.ts` | Counts words, finds repeats |
| `npm run content:factcheck` | Compares word forms with Wiktionary |
| `node scripts/guide.ts` | Makes the PDF guide again |
| `npm run deploy:pages` | Publishes the app |

## Where things are

| Folder | Contents |
|---|---|
| `content/` | Words and lessons |
| `src/engine/` | Learning rules |
| `src/screens/` | What you see |
| `specs/` | Spec Kit: what, why, plan and tasks |
| `docs/` | Guide, review and setup notes |
