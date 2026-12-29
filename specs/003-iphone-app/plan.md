# Plan

## Step 1: Home Screen app

Same code and site. Adds PNG icons, safe areas, the Home Screen guide, a request to keep storage, the share sheet for backups, and restore (`src/data/backup.ts`, `restore` in `src/data/localStore.ts`).

## Step 2: Flutter prototype (after the decision)

- Folder `mobile/` in this repository. Dart, Material 3, SQLite on the device. No server and no paid package.
- **Words**: the JSON files in `public/content/`, bundled with the app. One source for both apps.
- **Learning rules**: `src/engine/` ported to plain Dart. The TypeScript version stays the reference: a script writes its test cases to JSON, and the Dart tests must give the same results.
- **Progress**: import and export of the `wortanker-export` file.
- **Build**: a GitHub Actions macOS job runs the tests and makes the install file.
- **Prototype screens**: roadmap, practice, progress. Then a local daily reminder. Then a widget.

## Constitution check

The two-day rule, the locked next stage and the honest draft label apply on every platform.
