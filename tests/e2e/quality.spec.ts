import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Page } from '@playwright/test'
import { answer, begin, DAY1, draft, useSmallList, passCards } from './helpers.ts'

const check = async (page: Page, where: string) => {
  await page.locator('h1').first().waitFor()
  await page.evaluate(() => Promise.all(document.getAnimations().map((a) => a.finished)))
  const r = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze()
  expect(r.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(' ')}`), where).toEqual([])
  const over = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)
  expect(over, `${where} scrolls sideways`).toBeLessThanOrEqual(0)
  // Apple asks for 44 points: anything smaller is easy to miss with a thumb.
  const small = await page.evaluate(() => [...document.querySelectorAll('button, select, summary, nav a, input:not([type=checkbox]):not([type=file])')]
    .map((e) => ({ name: e.textContent || e.tagName, r: e.getBoundingClientRect() })).filter(({ r }) => r.width > 0 && (r.height < 43.5 || r.width < 43.5)).map(({ name }) => name))
  expect(small, `${where} has small buttons`).toEqual([])
}

for (const colorScheme of ['light', 'dark'] as const) test(`AC26: every screen passes axe and fits, ${colorScheme} @phone`, async ({ page }) => {
  await page.emulateMedia({ colorScheme })
  test.setTimeout(90_000)
  await page.goto('/')
  await check(page, 'welcome 1')
  await page.getByRole('button', { name: 'Next' }).click()
  await page.getByRole('heading', { name: 'Where do you want to start?' }).waitFor()
  await check(page, 'welcome 2')
  await begin(page)
  await check(page, 'today')
  await page.getByRole('button', { name: 'Learn 5 new words' }).click()
  await check(page, 'study card')
  await passCards(page)
  await check(page, 'typed question')
  await answer(page, 'wrong')
  await check(page, 'feedback')
  await page.getByRole('button', { name: 'Why?' }).click()
  await check(page, 'why dialog')
  await page.keyboard.press('Escape')
  await expect(page.getByRole('button', { name: 'Why?' })).toBeFocused()
  await page.goto('/word/de-strasse-noun')
  await page.getByRole('button', { name: 'Tough word' }).click()
  for (const p of ['/tough', '/dictionary', '/word/de-strasse-noun', '/word/de-aufstehen-verb', '/journey', '/progress', '/tonight', '/settings', '/references', '/reports', '/guide', '/word/grammar-accusative']) {
    await page.goto(p)
    await check(page, p)
  }
  await page.goto('/journey')
  await page.locator('.stop').first().click()
  await check(page, 'roadmap, open stop')
})

test('AC26: a question can be answered with the keyboard alone', async ({ page }) => {
  await useSmallList(page)
  await begin(page)
  const start = page.getByRole('button', { name: 'Learn 2 new words' })
  for (let i = 0; i < 12 && !(await start.evaluate((e) => e === document.activeElement)); i++) await page.keyboard.press('Tab')
  await page.keyboard.press('Enter')
  await page.getByText('New word', { exact: true }).waitFor()
  await expect(page.getByRole('button', { name: 'Continue' })).toBeFocused()
  await page.keyboard.press('Enter')
  await page.getByText('Eltern', { exact: true }).first().waitFor()
  await page.keyboard.press('Enter')
  // Choices first, by Tab and Enter, then the first typed question.
  for (let n = 0; n < 12; n++) {
    await page.locator('#prompt').waitFor()
    if (await page.getByRole('textbox').count()) break
    const right = (await draft(page)).active!.question.accepted[0]!
    const choice = page.getByRole('group').getByRole('button', { name: right, exact: true })
    for (let i = 0; i < 12 && !(await choice.evaluate((e) => e === document.activeElement)); i++) await page.keyboard.press('Tab')
    await page.keyboard.press('Enter')
    await expect(page.getByRole('button', { name: 'Continue' })).toBeFocused()
    await page.keyboard.press('Enter')
    await expect(page.locator('.feedback')).toHaveCount(0)
  }
  await expect(page.getByRole('textbox')).toBeFocused()
  await page.keyboard.type((await draft(page)).active!.question.accepted[0]!)
  await page.keyboard.press('Enter')
  await expect(page.getByRole('heading', { name: 'Correct' })).toBeVisible()
  await expect(page.getByRole('button', { name: 'Continue' })).toBeFocused()
})

test('AC27: without a German voice, study still works and nothing plays by itself', async ({ page }) => {
  await page.addInitScript(() => {
    (window as unknown as { spoken: number }).spoken = 0
    speechSynthesis.getVoices = () => []
    speechSynthesis.speak = () => { (window as unknown as { spoken: number }).spoken++ }
  })
  await useSmallList(page)
  await begin(page)
  await page.getByRole('button', { name: 'Learn 2 new words' }).click()
  await expect(page.getByText('No German voice on this device.')).toBeVisible()
  await passCards(page)
  await expect(page.getByRole('button', { name: 'Listen' })).toHaveCount(0) // word recall never offers audio
  await answer(page, 'right')
  expect(await page.evaluate(() => (window as unknown as { spoken: number }).spoken)).toBe(0)
})

test('AC23: a session makes no request to another site', async ({ page }) => {
  const outside: string[] = []
  page.on('request', (r) => { if (!r.url().startsWith('http://127.0.0.1:4173') && !/^(data|blob):/.test(r.url())) outside.push(r.url()) })
  await page.clock.setFixedTime(DAY1)
  for (const p of ['/today', '/tonight', '/references', '/dictionary']) { await page.goto(p); await page.locator('h1').waitFor() }
  expect(outside).toEqual([])
})

test('AC25: the timer runs on study screens and stops when idle', async ({ page }) => {
  await useSmallList(page)
  await page.clock.install({ time: DAY1 })
  await begin(page)
  await page.getByRole('button', { name: 'Learn 2 new words' }).click()
  await page.getByText('New word', { exact: true }).waitFor()
  await page.clock.runFor(5 * 60_000) // no input: only the first 90 s count
  await page.getByRole('button', { name: 'Pause' }).click()
  await page.goto('/progress')
  await expect(page.getByText(/: 1 min, /)).toBeVisible()
})
