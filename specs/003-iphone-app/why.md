# Why Wortanker moved to the phone

## The problem

The web app worked, but it was built for a place where its owner rarely is: in front of the PC. Wortanker finishes a word only when it is right on two different days, and brings it back after 3, 7, 14 and 30 days. That only helps someone who opens the app on those days. A method that depends on coming back needs a device that is always there.

So the move to the phone is about the method, not about having an app.

## The experience before and after

| Moment | On the PC | On the iPhone |
|---|---|---|
| Ten free minutes on a train | Not possible | Tap the icon and answer |
| No signal | Not relevant at a desk | Works the same |
| Interrupted in the middle of a question | Leave the desk, lose the thread | Lock the phone; the same question is waiting |
| "What is due today?" | Find out in the evening, if the PC is on | One tap |
| Progress | On a machine that is often off | In the pocket, with a backup file |

## What this asked of the design

| Need | Decision |
|---|---|
| One hand, often standing | The next button sits above the menu, in thumb reach, and stays there |
| Short sessions | Every step is saved before the next one shows |
| No cost, no login | Progress stays on the phone; no server |
| Trust in the record | Backup and restore; a damaged file changes nothing |
| No weekly return to the PC | Home Screen app first, Flutter later (see [research.md](research.md)) |

Testing in Safari's engine found four problems that desktop testing had missed: a fast tap could be lost, the Continue button could move under the finger, it could start out of view, and a dialog could close by itself. All four are fixed.

## Decisions after the first version

| What happened | Decision |
|---|---|
| Only 400 words were ready, so a learner would soon run out | Write A1, A2 and B1 in full: 2,500 words and 125 lessons |
| Teal meant both "tap here" and "correct" | One meaning per colour, as iPhone users expect; dark mode follows the phone |
| A second opening took 23 seconds with 27 downloads | One word file and a retry; openings from the phone now take under half a second |
| The draft notice pushed the answer down while practising | Show it only where there is room |
| No German teacher is available | Compare word forms with Wiktionary; the owner reports the rest while studying |

## What would show that it made a difference

The number of words opened proves little. These would show a change:

1. Study happens on more days per week than with the PC.
2. Words come back on the day they are due, not in a pile later.
3. Words are still right at the 14 and 30 day reviews.
4. The learner uses a word in real life that they first met here.

The app records 1 to 3. Only the learner can report 4.

## What is not known yet

- This rests on one learner's own experience, not on interviews or a study.
- It has not been used on a real iPhone yet. T206 and T207 are there to find out.
- The German has not been checked by a teacher. The owner chose to spot mistakes while studying; the app says it is a draft.
- If study days do not go up after a week on the phone, the place was not the main problem, and the next step should be reminders or shorter rounds, not more features.
