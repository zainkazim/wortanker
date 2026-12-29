import { readFileSync } from 'node:fs'
import { expect, test } from '@playwright/test'
import { answer, begin, finishRound, passCards } from './helpers.ts'

const UA = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.5 Mobile/15E148 Safari/604.1'

test('FR-201: an iPhone browser is told to use the Home Screen first; the installed app is not @webkit', async ({ browser, baseURL }) => {
  const page = await (await browser.newContext({ userAgent: UA, baseURL, viewport: { width: 390, height: 844 } })).newPage()
  await page.goto('/')
  await expect(page.getByRole('heading', { name: 'Put Wortanker on your iPhone first' })).toBeVisible()
  await page.addInitScript(() => Object.defineProperty(navigator, 'standalone', { value: true }))
  await page.reload()
  await expect(page.getByRole('heading', { name: 'Welcome to Wortanker' })).toBeVisible()
  await expect(page.getByRole('heading', { name: 'Put Wortanker on your iPhone first' })).toHaveCount(0)
  const icon = await page.locator('link[rel=apple-touch-icon]').getAttribute('href')
  expect((await page.request.get(icon!)).headers()['content-type']).toBe('image/png')
})

test('FR-203: progress moves to a new device with a backup file @webkit', async ({ page, browser, baseURL }) => {
  await begin(page, 'B1')
  await page.getByRole('button', { name: 'Learn 5 new words' }).click()
  await passCards(page)
  await answer(page, 'right')
  await page.goto('/settings')
  const wait = page.waitForEvent('download')
  await page.getByRole('button', { name: 'Save a backup' }).click()
  const text = readFileSync(await (await wait).path())
  await page.close()

  const phone = await (await browser.newContext({ baseURL, viewport: { width: 390, height: 844 } })).newPage()
  await phone.goto('/')
  await phone.getByRole('link', { name: 'Restore your backup' }).click()
  await phone.getByLabel('Restore a backup').setInputFiles({ name: 'x.json', mimeType: 'application/json', buffer: Buffer.from('nope') })
  await phone.getByRole('button', { name: 'Restore', exact: true }).click()
  await expect(phone.getByText('Nothing was changed. This is not a Wortanker backup file.')).toBeVisible()
  await phone.getByLabel('Restore a backup').setInputFiles({ name: 'b.json', mimeType: 'application/json', buffer: text })
  await phone.getByRole('button', { name: 'Restore', exact: true }).click()
  await expect(phone.getByText('Restored 1 word.')).toBeVisible()
  await phone.goto('/')
  await expect(phone.getByText('B1 · Stage 1', { exact: true })).toBeVisible()
  await expect(phone.getByText('You have started 1 word.')).toBeVisible()
})

test('FR-202: the Continue button does not move after an answer @webkit', async ({ page }) => {
  await begin(page)
  await page.getByRole('button', { name: 'Learn 5 new words' }).click()
  // On a phone the button is in view above the menu straight away, with no scrolling.
  const box = (await page.getByRole('button', { name: 'Continue' }).boundingBox())!
  const menu = (await page.getByRole('navigation').boundingBox())!
  expect(box.y).toBeGreaterThan(0)
  expect(box.y + box.height).toBeLessThanOrEqual(menu.y)
  expect(await page.evaluate(() => scrollY)).toBe(0)
  await passCards(page)
  // Notes the button's position in every frame from the moment it appears.
  await page.evaluate(() => {
    const seen: number[] = []
    Object.assign(window, { seen })
    const look = () => { const b = [...document.querySelectorAll('button')].find((x) => x.textContent === 'Continue'); if (b) seen.push(Math.round(b.offsetTop)); requestAnimationFrame(look) }
    look()
  })
  await answer(page, 'right')
  await page.waitForTimeout(600)
  const seen = await page.evaluate(() => (window as unknown as { seen: number[] }).seen)
  expect(seen.length).toBeGreaterThan(5)
  expect([...new Set(seen)]).toHaveLength(1)
})

test('FR-202: a whole round works in Safari\'s engine @webkit', async ({ page }) => {
  await begin(page)
  await page.getByRole('button', { name: 'Learn 5 new words' }).click()
  await finishRound(page)
  await page.goto('/journey')
  await expect(page.getByText('You have started 5 words.')).toBeVisible()
})
