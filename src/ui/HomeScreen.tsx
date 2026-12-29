import { needsHomeScreen } from '../app/phone.ts'

export const HomeScreenSteps = () => (
  <ol className="steps">
    <li>Open this page in <strong>Safari</strong>.</li>
    <li>Tap <strong>Share</strong> (the square with an arrow). If you do not see it, tap <strong>•••</strong> first.</li>
    <li>Scroll down and tap <strong>Add to Home Screen</strong> (German: <span lang="de">Zum Home-Bildschirm</span>), then <strong>Add</strong>.</li>
    <li>From now on, open Wortanker from the new icon.</li>
  </ol>
)

/** Shown on iPhones before the first word, because the Home Screen app starts with its own empty storage. */
export function HomeScreenCard() {
  if (!needsHomeScreen()) return null
  return (
    <section className="card phone">
      <h2>Put Wortanker on your iPhone first</h2>
      <p>It then opens like an app, full screen and without internet. Do this before you start: the icon keeps its own progress, separate from Safari.</p>
      <HomeScreenSteps />
    </section>
  )
}
