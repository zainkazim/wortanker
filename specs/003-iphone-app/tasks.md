# Tasks

## Step 1: Home Screen app

- [X] T201 Icons, title and full-screen settings in `index.html`, `vite.config.ts`, `scripts/icons.ts`
- [X] T202 Safe areas and touch behaviour in `src/ui/styles.css`
- [X] T203 Home Screen guide in `src/ui/HomeScreen.tsx`
- [X] T204 Backup through the share sheet, and restore with checks in `src/app/phone.ts`, `src/data/backup.ts`
- [X] T205 Tests in Safari's engine in `tests/e2e/phone.spec.ts`
- [X] T208 Colours, dark mode, phone text size, tab icons and 44-point buttons (FR-206) in `src/ui/styles.css`, tested in `tests/e2e/quality.spec.ts`
- [X] T219 List of reported mistakes (FR-207) in `src/screens/Reports.tsx`, tested in `tests/e2e/safety.spec.ts`
- [X] T220 Failed saves, crash screen and backup reminder (FR-208) in `src/app/CrashScreen.tsx`, `src/app/controller.ts`
- [X] T221 Content Security Policy (FR-209) in `vite.config.ts`
- [X] T222 Smaller word file and search index built at first use in `src/content/pack.ts`, `src/content/repository.ts`
- [X] T223 Larger type, less text and a practice screen without menus (FR-210) in `src/ui/styles.css`, `src/screens/`
- [X] T224 Icon without the Share menu (FR-201) in `scripts/profile.ts`, `src/ui/HomeScreen.tsx`
- [X] T226 Tip on every question (FR-211) in `src/engine/`, `src/screens/Practice.tsx`, tested in `tests/unit/`, `tests/e2e/journey.spec.ts`
- [X] T227 Reopen at the same question, also on a later day (FR-212) in `src/app/controller.ts`, `src/app/App.tsx`, tested in `tests/e2e/phone.spec.ts`
- [X] T228 Words finished per level and a progress report (FR-213) in `src/ui/progressReport.ts`, `src/screens/Progress.tsx`, tested in `tests/unit/report.test.ts`
- [X] T229 Word first, forms later, shorter rounds (FR-214, FR-215) in `src/engine/planner.ts`, `src/engine/questions.ts`, policy `gate-v4-proposed`, tested in `tests/unit/planner.test.ts`
- [X] T230 End of a round (FR-216) in `src/screens/Practice.tsx`, `src/engine/progress.ts`; install steps only before installing
- [X] T231 One question per word (FR-217 to FR-219): `src/engine/word.ts`, planner, gate, questions, policy `word-v5`, tested in `tests/unit/planner.test.ts`, `gate.test.ts`, `normalise.test.ts`
- [X] T232 `scripts/simulate.ts`: how many days a stage takes
- [X] T233 Tough words (FR-221): `src/screens/Tough.tsx`, `planTough` in `src/engine/planner.ts`, `src/app/controller.ts`, tested in `tests/unit/`, `tests/rules/` and `tests/e2e/phone.spec.ts`
- [ ] T225 OWNER Try both ways to add the icon on the iPhone
- [ ] T206 OWNER Add it to a real iPhone, study offline, make a backup and restore it
- [ ] T207 OWNER Seven days of phone-only study (SC-202)

## Step 2: Flutter prototype

- [ ] T210 OWNER Decide: weekly install for free, 99 USD a year, or stay with step 1
- [ ] T211 Export engine test cases to JSON
- [ ] T212 `mobile/` project and GitHub Actions macOS build
- [ ] T213 Port the learning rules to Dart; pass T211
- [ ] T214 Storage, bundled words, backup import and export
- [ ] T215 Roadmap, practice and progress screens
- [ ] T216 OWNER First install on the iPhone
- [ ] T217 Daily local reminder
- [ ] T218 Widget with questions due
