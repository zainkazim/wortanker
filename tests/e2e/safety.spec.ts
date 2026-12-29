import { expect, test } from '@playwright/test'
import { answer, begin, passCards, useSmallList } from './helpers.ts'

test('a reported mistake can be read, copied and deleted later @webkit', async ({ page, browserName }) => {
  await useSmallList(page)
  await begin(page)
  await page.goto('/word/de-tuer-noun')
  await page.getByRole('button', { name: 'Report a mistake' }).click()
  await page.getByLabel('What is wrong?').fill('The sentence sounds odd')
  await page.getByRole('button', { name: 'Save report' }).click()
  await page.getByRole('link', { name: 'See your reports' }).click()
  await page.reload() // still there after closing the app
  await expect(page.getByText('1 report on this device.')).toBeVisible()
  await expect(page.getByText('The sentence sounds odd')).toBeVisible()
  if (browserName === 'chromium') {
    await page.context().grantPermissions(['clipboard-read', 'clipboard-write'])
    await page.getByRole('button', { name: 'Copy all' }).click()
    await expect(page.getByText('Copied.')).toBeVisible()
    expect(await page.evaluate(() => navigator.clipboard.readText())).toContain('Tür')
  }
  await page.getByRole('listitem').getByRole('button', { name: 'Delete' }).click()
  await page.getByRole('dialog').getByRole('button', { name: 'Delete' }).click()
  await expect(page.getByText('No reports yet.')).toBeVisible()
})

test('the security policy blocks other sites and breaks no screen @webkit', async ({ page }) => {
  const blocked: string[] = []
  page.on('console', (m) => { if (/Content.Security.Policy|Refused to/i.test(m.text())) blocked.push(m.text()) })
  await useSmallList(page)
  await begin(page)
  for (const p of ['/journey', '/dictionary', '/progress', '/tonight', '/settings', '/guide', '/reports']) { await page.goto(p); await page.locator('h1').waitFor() }
  expect(blocked).toEqual([])
  const outside = await page.evaluate(() => fetch('https://example.com/').then(() => 'sent', () => 'blocked'))
  expect(outside).toBe('blocked')
  expect(blocked.length).toBeGreaterThan(0)
})

test('when the phone cannot save, the app says so and keeps the earlier answers @webkit', async ({ page }) => {
  await useSmallList(page)
  await begin(page)
  await page.getByRole('button', { name: 'Learn 2 new words' }).click()
  await passCards(page)
  await answer(page, 'right')
  await page.evaluate(() => { IDBObjectStore.prototype.put = () => { throw new DOMException('disk full', 'QuotaExceededError') } })
  await page.getByRole('button', { name: 'Continue' }).click()
  await expect(page.getByText('Your last step was not saved.')).toBeVisible()
  await page.getByRole('button', { name: 'Open again' }).click()
  await page.goto('/today')
  await expect(page.getByText('answers today')).toBeVisible()
  await expect(page.locator('.stat').nth(1)).toContainText('1')
})

test('a faulty screen offers a way back instead of a blank page', async ({ page }) => {
  await useSmallList(page)
  await begin(page)
  await page.evaluate(() => { Intl.DateTimeFormat.prototype.format = () => { throw new Error('broken') }; Number.prototype.toLocaleString = () => { throw new Error('broken') } })
  await page.getByRole('link', { name: 'Dictionary' }).click()
  await expect(page.getByRole('heading', { name: 'Something went wrong' })).toBeVisible()
  await page.getByRole('button', { name: 'Start again' }).click()
  await expect(page.getByRole('heading', { name: 'Your roadmap' })).toBeVisible()
})
