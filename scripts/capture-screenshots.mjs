import { mkdir } from 'node:fs/promises'
import { chromium } from 'playwright'

const baseUrl = process.env.DASHBOARD_URL || 'http://127.0.0.1:5173'
const requestedPage = process.argv[2]
const pages = [
  { name: 'overview', path: '/' },
  { name: 'tax-electric', path: '/tax-electric' },
  { name: 'production', path: '/production' },
  { name: 'sales', path: '/sales' },
  { name: 'confidence', path: '/confidence' },
  { name: 'economy', path: '/economy' },
].filter((page) => !requestedPage || page.name === requestedPage)

if (pages.length === 0) throw new Error(`Unknown dashboard page: ${requestedPage}`)

await mkdir('screenshots', { recursive: true })
const browser = await chromium.launch({ headless: true })
const context = await browser.newContext({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 1 })

try {
  for (const dashboardPage of pages) {
    const page = await context.newPage()
    const errors = []
    page.on('console', (message) => {
      if (message.type() === 'error' || message.type() === 'warning') errors.push(`${message.type()}: ${message.text()}`)
    })
    page.on('pageerror', (error) => errors.push(error.message))
    await page.goto(`${baseUrl}${dashboardPage.path}`, { waitUntil: 'networkidle' })
    await page.locator('.data-state--loading').waitFor({ state: 'detached', timeout: 10_000 }).catch(() => undefined)
    await page.waitForTimeout(800)
    await page.screenshot({ path: `screenshots/${dashboardPage.name}.png`, fullPage: false })
    if (errors.length > 0) throw new Error(`${dashboardPage.name} console errors:\n${errors.join('\n')}`)
    await page.close()
  }
} finally {
  await browser.close()
}
