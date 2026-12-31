import type { Page } from '@playwright/test'
import { nouns, verbs } from '../../content/batch-01.ts'
import { expand } from '../../content/expand.ts'
import { POLICY } from '../../src/engine/policy.ts'
import type { Entry, Manifest } from '../../src/engine/types.ts'
import type { Draft } from '../../src/app/controller.ts'

/** 10:00 Berlin. */
export const DAY1 = new Date('2026-12-29T09:00:00Z')
export const later = (hours: number) => new Date(DAY1.getTime() + hours * 3_600_000)

const pick = (word: string, order: number, batchId: number): Entry =>
  expand([...nouns, ...verbs].find((r) => r.de === word)!, { level: 'A1', batchId, order, distractorsDe: ['Lampe', 'Stadt', 'Woche'] })
/** A tiny two-batch list, so a whole gate cycle fits in one test. */
export const small: Entry[][] = [[pick('Tür', 1, 1), pick('Eltern', 2, 1)], [pick('Buch', 3, 2)]]

export async function useSmallList(page: Page, plannedBatches = 2) {
  const manifest: Manifest = {
    corpusVersion: 'e2e-1', policyVersion: POLICY.version, status: 'draft', plannedEntries: 3, plannedBatches, levels: [{ level: 'A1', name: 'Harbour', first: 1, last: plannedBatches }], history: ['e2e-1'], changes: [],
    batches: small.map((b, i) => ({ id: i + 1, title: `Test ${i + 1}`, file: `batch-0${i + 1}.json`, entryIds: b.map((e) => e.id) })),
  }
  await page.route('**/content/**', (route) => {
    const path = new URL(route.request().url()).pathname
    const body = path.endsWith('current.json') ? { corpusVersion: 'e2e-1' } : path.endsWith('manifest.json') ? manifest : small[Number(path.match(/batch-0(\d)/)![1]) - 1]
    return route.fulfill({ json: body })
  })
}

/** First visit: reads the idea, picks a level, then opens Today. */
export async function begin(page: Page, level = 'A1') {
  await page.goto('/')
  const skip = page.getByRole('button', { name: 'Continue in the browser' }) // iPhones see the install page first
  await skip.or(page.getByRole('button', { name: 'Next' })).waitFor()
  if (await skip.isVisible()) await skip.click()
  await page.getByRole('button', { name: 'Next' }).click()
  await page.getByRole('button', { name: `Start at ${level}` }).click()
  await page.getByRole('heading', { name: 'Your roadmap' }).waitFor()
  await page.goto('/today')
}

/** The open question, as the app saved it. */
export const draft = (page: Page): Promise<Draft> => page.evaluate(() => new Promise((resolve, reject) => {
  const open = indexedDB.open('wortanker-outbox-local')
  open.onerror = () => reject(open.error)
  open.onsuccess = () => {
    const get = open.result.transaction('meta').objectStore('meta').get('draft')
    get.onsuccess = () => { open.result.close(); resolve(get.result) }
  }
}))

export async function answer(page: Page, how: 'right' | 'wrong') {
  // The screen may be a moment ahead of the disk, so wait until both show the same open question.
  await page.locator('#prompt').waitFor()
  let active = (await draft(page))?.active
  for (let i = 0; i < 100 && (!active || active.feedback || active.question.prompt !== await page.locator('#prompt').textContent()); i++) {
    await page.waitForTimeout(20)
    active = (await draft(page))?.active
  }
  const q = active!.question
  if (q.choices) {
    const c = q.choices.find((x) => q.accepted.includes(x) === (how === 'right'))!
    await page.getByRole('group').getByRole('button', { name: c, exact: true }).click()
  } else {
    await page.getByRole('textbox').fill(how === 'right' ? q.accepted[0]! : 'xyz')
    await page.keyboard.press('Enter')
  }
  await page.locator('.feedback').waitFor()
  return q
}
/** Plays the open round to its end with right answers. */
export async function finishRound(page: Page) {
  for (let i = 0; i < 60; i++) {
    await page.locator('.word, #prompt').or(page.getByRole('heading', { name: 'Round finished' })).first().waitFor()
    if (await page.getByRole('heading', { name: 'Round finished' }).isVisible()) return i
    if (await page.locator('#prompt').isVisible()) await answer(page, 'right')
    const word = await page.locator('.word').count() ? await page.locator('.word').textContent() : null
    await page.getByRole('button', { name: 'Continue' }).click()
    await page.waitForFunction((w) => w === null ? !document.querySelector('.feedback') : document.querySelector('.word')?.textContent !== w, word)
  }
  throw new Error('round did not end')
}

/** Plays every round that is open now, apart from new words. */
export async function playDay(page: Page) {
  await page.goto('/today')
  const next = page.getByRole('button', { name: /^Practise/ })
  await next.or(page.getByText('You are done for now.')).or(page.getByText('You finished this stage.')).or(page.getByRole('button', { name: /^Learn/ })).first().waitFor()
  while (await next.isVisible()) {
    await next.click()
    await finishRound(page)
    await page.getByRole('button', { name: 'End session' }).click()
    await page.getByRole('heading', { name: 'Today' }).waitFor()
  }
}

/** Answers the easy questions until one has to be typed. */
export async function toTyped(page: Page) {
  await passCards(page)
  for (let i = 0; i < 20; i++) {
    await page.locator('#prompt').waitFor()
    if (await page.getByRole('textbox').count()) return
    await answer(page, 'right')
    await page.getByRole('button', { name: 'Continue' }).click()
    await page.waitForFunction(() => !document.querySelector('.feedback'))
  }
  throw new Error('no typed question')
}

/** Reads through the new-word cards to the first question. */
export async function passCards(page: Page) {
  await page.locator('.word, #prompt').first().waitFor()
  while (await page.locator('.word').count()) {
    const word = await page.locator('.word').textContent()
    await page.getByRole('button', { name: 'Continue' }).click()
    await page.waitForFunction((w) => document.querySelector('#prompt') || document.querySelector('.word')?.textContent !== w, word)
    await page.locator('.word, #prompt').first().waitFor()
  }
}
