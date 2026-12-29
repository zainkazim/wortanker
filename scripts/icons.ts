/** Draws the PNG icons from public/logo.svg. iPhones ignore SVG icons and round the corners themselves. */
import { readFileSync } from 'node:fs'
import { chromium } from '@playwright/test'

const svg = readFileSync('public/logo.svg', 'utf8').replace('rx="14" ', '')
const browser = await chromium.launch({ channel: 'chrome' })
for (const [file, size] of [['apple-touch-icon', 180], ['icon-192', 192], ['icon-512', 512]] as const) {
  const page = await browser.newPage({ viewport: { width: size, height: size } })
  await page.setContent(`<style>body{margin:0;background:#0B6B63}svg{display:block;width:100%;height:100%}</style>${svg}`)
  await page.screenshot({ path: `public/${file}.png` })
}
await browser.close()
