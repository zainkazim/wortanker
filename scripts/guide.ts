/** Prints docs/how-to-use.html to a two-page PDF. */
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { chromium } from '@playwright/test'

const browser = await chromium.launch({ channel: 'chrome' })
const page = await browser.newPage()
await page.goto(pathToFileURL(resolve('docs/how-to-use.html')).href)
await page.pdf({ path: 'docs/how-to-use.pdf', preferCSSPageSize: true, printBackground: true })
await browser.close()
