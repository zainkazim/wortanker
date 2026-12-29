import { test } from '@playwright/test'
import { answer, begin, DAY1, passCards } from './helpers.ts'

/** Not a check: saves pictures for a person to look at. Run with SHOTS=folder, and DARK=1 for dark mode. */
const dir = process.env.SHOTS
test('screenshots', async ({ page }) => {
  test.skip(!dir, 'set SHOTS to a folder')
  await page.setViewportSize({ width: 390, height: 844 })
  if (process.env.DARK) await page.emulateMedia({ colorScheme: 'dark' })
  await page.clock.setFixedTime(DAY1)
  const shot = (n: string) => page.screenshot({ path: `${dir}/${n}.png` })
  await page.goto('/'); await page.locator('h1').waitFor(); await shot('0-welcome-1')
  await page.getByRole('button', { name: 'Next' }).click(); await page.getByText('60%').first().waitFor(); await shot('0-welcome-2')
  await page.getByRole('button', { name: 'Next' }).click(); await page.getByText('Start at A1').waitFor(); await page.screenshot({ path: `${dir}/0-welcome-3.png`, fullPage: true })
  await begin(page); await shot('1-today')
  await page.getByRole('button', { name: 'Learn 5 new words' }).click()
  await page.getByText('New word', { exact: true }).waitFor(); await shot('2-word')
  await passCards(page)
  await answer(page, 'wrong'); await page.waitForTimeout(300); await shot('3-feedback')
  for (const p of ['guide', 'word/grammar-accusative', 'journey', 'progress', 'tonight', 'dictionary']) { await page.goto(`/${p}`); await page.locator('h1').waitFor(); await page.waitForTimeout(150); await page.screenshot({ path: `${dir}/4-${p.replace('/', '-')}.png`, fullPage: p !== 'dictionary' }) }
})
