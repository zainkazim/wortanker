import { expect, test } from '@playwright/test'
import { begin } from './helpers.ts'

test.use({ serviceWorkers: 'allow' })
test('AC16: after one visit the app opens and saves answers with no connection', async ({ page, context }) => {
  await begin(page)
  await page.evaluate(() => navigator.serviceWorker.ready)
  await page.waitForFunction(async () => (await caches.keys()).length > 0)
  await page.reload()
  await context.setOffline(true)
  await page.goto('/dictionary')
  await page.getByRole('searchbox').fill('strasse')
  await expect(page.getByRole('link', { name: /die Straße street/ })).toBeVisible()
  await page.goto('/today')
  await page.getByRole('button', { name: 'Learn 5 new words' }).click()
  await expect(page.getByText('New word', { exact: true })).toBeVisible()
})
