import { test } from '@playwright/test'
import { answer, DAY1, passCards } from './helpers.ts'

/** Not a check: saves pictures for a person to look at. Run with SHOTS=folder. */
const dir = process.env.SHOTS
test('screenshots', async ({ page }) => {
  test.skip(!dir, 'set SHOTS to a folder')
  await page.setViewportSize({ width: 390, height: 844 })
  await page.clock.setFixedTime(DAY1)
  const shot = (n: string) => page.screenshot({ path: `${dir}/${n}.png` })
  await page.goto('/today'); await page.locator('h1').waitFor(); await shot('1-today')
  await page.getByRole('button', { name: 'Learn 5 new words' }).click()
  await page.getByText('New word', { exact: true }).waitFor(); await shot('2-word')
  await passCards(page)
  await answer(page, 'wrong'); await page.waitForTimeout(300); await shot('3-feedback')
  for (const p of ['journey', 'progress', 'tonight', 'dictionary']) { await page.goto(`/${p}`); await page.locator('h1').waitFor(); await page.waitForTimeout(150); await shot(`4-${p}`) }
})
