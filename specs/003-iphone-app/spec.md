# Feature: Wortanker on the iPhone

**Status**: step 1 built 2026-12-29 and tested in Safari's engine, not yet on a real iPhone; step 2 needs the owner's decision.
**Asked for by the owner**: use the app mainly on an iPhone, without needing the PC, without API or other costs, with progress always at hand. Flutter was suggested.

The reasons and the experience behind this are in [why.md](why.md).

## User stories

1. **P1** I open Wortanker from an icon on my iPhone, on the train, without internet, and continue where I stopped.
2. **P1** I bring the progress I already have to the phone.
3. **P2** I have a native app with a daily reminder and a widget that shows what is due.

## Requirements

- **FR-201** An iPhone visitor in a browser sees how to add the app to the Home Screen before starting, because the icon has its own storage. A second way, an Apple Web Clip file, works without the Share menu.
- **FR-202** The app runs full screen, keeps clear of the notch and the home bar, works offline, and works in Safari's engine.
  The next button is in view without scrolling, does not move, and never loses a tap.
- **FR-203** A backup file moves all progress to another device. A damaged or foreign file changes nothing.
- **FR-204** Running costs are zero: no paid API, no server, no account.
- **FR-206** Colours mean one thing everywhere: blue can be tapped or is where you are, green is right or finished, red is wrong or deletes, orange asks for attention. A word or sign always says the same. Light and dark follow the phone, text passes WCAG AA, and buttons are at least 44 points.
- **FR-207** Reported mistakes are listed in the app with word, question, text and date. They can be copied, sent and deleted one by one, and they are in the backup.
- **FR-208** A failed save is always shown. A faulty screen offers a restart and a backup instead of a blank page. A reminder appears when the last backup is over a week old.
- **FR-209** The published app may only load from and connect to its own address. The word file name contains its checksum.
- **FR-210** One thing per screen: while practising, only the question is shown. Words are large, explanations open on request, and text follows the size set on the phone.
- **FR-211** Every question has a tip with the correct answer. The learner closes it and enters the answer. That counts as practice, not as a mistake, unless the word was known before (FR-006). A miss comes back once in the round, and after a tip only in a later round, so a learner can always move on.
- **FR-212** Closing the app never loses the place. The next start opens the same question, also on a later day. A later day counts as a new session (FR-004).
- **FR-213** Progress shows the finished words of every level. It can be saved as a readable text report, or as a JSON backup that the app can restore.
- **FR-214, FR-215** Replaced by FR-217 and FR-218.
- **FR-216** The end of a round shows the words that were met and finished, the stage and the days in a row. The days never open anything.
- **FR-217** One word has one open question at a time. Day 1: pick the meaning, then write the word. Next day: write it again, and it is finished. Then single reviews after about 4, 14, 45, 120 and 180 days, taking turns between a form and the word. A round has five new words and up to ten known ones. Only when more than 25 words wait is a round without new words. A lesson asks two rules a day.
- **FR-218** A noun is written with its article, and the Perfekt with hat or ist. An answer without that part is nearly right and comes back; a wrong article is wrong.
- **FR-219** The next stage opens when everything in it was seen and 80% is finished. Forms, reviews and older stages never close it. This replaces the rule in 001 that every check must be right and nothing may be due.
- **FR-220** A new version installs itself when the app is opened or comes to the front, but not during a round. Progress and an open round stay.
- **FR-221** The learner can mark any word as tough and take it off again. The list is on Today and is practised in rounds of up to 10 words, five of them new. Practised words go to the back. A word from a later stage can be practised, but nothing is recorded until its stage is open. The list is part of the backup and the report.
- **FR-205** (step 2) The Flutter app reads the same word files and the same backup file, and follows the same learning rules.

## Success

- **SC-201** Opening from the icon to the first question takes under 3 seconds after the first visit.
- **SC-202** Seven days of phone-only study with no lost answer.
- **SC-203** A backup from the web app opens in the Flutter app with the same counts.

## Not included

App Store release, Android release, push messages from a server.
