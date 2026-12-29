# Research: ways onto the iPhone (checked 2026-12-29)

| | Home Screen app (step 1) | Flutter, free Apple account | Flutter, Apple Developer Program |
|---|---|---|---|
| Cost | 0 | 0 | 99 USD a year |
| Needs the PC | No | Every 7 days, to install again | No, updates come through TestFlight |
| Needs a Mac | No | Yes; a GitHub build machine can stand in | Yes; the same |
| Offline and own icon | Yes | Yes | Yes |
| Reminders on the phone | No (needs a push server) | Yes | Yes |
| Widget | No | Probably; not confirmed for free accounts | Yes |
| Work | Small | Learning rules and all screens written again in Dart | The same |

## Facts

- Free Apple accounts: installs expire 7 days after issue, at most 3 devices. https://developer.apple.com/support/compare-memberships
- iOS apps can only be built on macOS. Standard GitHub build machines are free for public repositories. https://docs.github.com/en/billing/concepts/product-billing/github-actions
- From Windows, a tool such as Sideloadly can sign and install the built file with a free Apple account. This has not been tried here. It means giving an Apple login to a third-party tool, so use a separate Apple account.
- WebKit counts days of use for Home Screen apps separately from Safari, and is more willing to keep their data. https://webkit.org/blog/14403/updates-to-storage-policy/ Some developers still report losses, so backups matter.

## Decision

Step 1 first: it meets stories 1 and 2 today, for free, with no expiry. Flutter on a free account would bring back the weekly need for the PC, which is what the owner wants to avoid. Flutter is worth it once reminders or a widget matter enough to pay, or if weekly installs are acceptable.
