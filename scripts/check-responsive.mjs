import { spawn } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import { chromium } from 'playwright'

const host = '127.0.0.1'
const port = 4173
const baseUrl = `http://${host}:${port}`
const viteBin = fileURLToPath(new URL('../node_modules/vite/bin/vite.js', import.meta.url))
const routes = [
  { name: 'overview', path: '/', kpis: 6 },
  { name: 'tax-electric', path: '/tax-electric', kpis: 4 },
  { name: 'production', path: '/production', kpis: 4 },
  { name: 'sales', path: '/sales', kpis: 4 },
  { name: 'confidence', path: '/confidence', kpis: 4 },
  { name: 'economy', path: '/economy', kpis: 4 },
]
const viewports = [
  { width: 1920, height: 1080 },
  { width: 1440, height: 900 },
  { width: 1366, height: 768 },
]

async function waitForServer() {
  for (let attempt = 0; attempt < 40; attempt += 1) {
    try {
      const response = await fetch(baseUrl)
      if (response.ok) return
    } catch {
      // Preview is still starting.
    }
    await new Promise((resolve) => setTimeout(resolve, 250))
  }
  throw new Error('Vite preview did not start in time')
}

const preview = spawn(process.execPath, [viteBin, 'preview', '--host', host, '--port', String(port), '--strictPort'], {
  stdio: ['ignore', 'pipe', 'pipe'],
})
const browser = await chromium.launch({ headless: true })
const failures = []

try {
  await waitForServer()
  for (const viewport of viewports) {
    const context = await browser.newContext({ viewport })
    for (const route of routes) {
      const page = await context.newPage()
      const runtimeErrors = []
      page.on('console', (message) => {
        if (message.type() === 'error' || message.type() === 'warning') runtimeErrors.push(`${message.type()}: ${message.text()}`)
      })
      page.on('pageerror', (error) => runtimeErrors.push(error.message))
      await page.goto(`${baseUrl}${route.path}`, { waitUntil: 'networkidle' })
      await page.locator('.data-state--loading').waitFor({ state: 'detached', timeout: 10_000 }).catch(() => undefined)
      await page.waitForFunction(() => {
        const canvases = [...document.querySelectorAll('canvas')]
        return canvases.length > 0 && canvases.every((canvas) => canvas.width > 0 && canvas.height > 0)
      }, undefined, { timeout: 5_000 }).catch(() => undefined)
      await page.waitForTimeout(100)
      const result = await page.evaluate(({ expectedKpis }) => {
        const root = document.documentElement
        const canvases = [...document.querySelectorAll('canvas')]
        return {
          clientWidth: root.clientWidth,
          scrollWidth: root.scrollWidth,
          activeNavCount: document.querySelectorAll('.sidebar__link--active').length,
          kpiCount: document.querySelectorAll('.kpi-card').length,
          expectedKpis,
          invalidCanvases: canvases.filter((canvas) => canvas.width <= 0 || canvas.height <= 0).length,
          canvasCount: canvases.length,
        }
      }, { expectedKpis: route.kpis })

      const label = `${route.name} ${viewport.width}x${viewport.height}`
      if (result.scrollWidth > result.clientWidth + 1) failures.push(`${label}: document horizontal overflow ${result.scrollWidth - result.clientWidth}px`)
      if (result.activeNavCount !== 1) failures.push(`${label}: expected one active navigation item`)
      if (result.kpiCount !== result.expectedKpis) failures.push(`${label}: expected ${result.expectedKpis} KPI cards, got ${result.kpiCount}`)
      if (result.canvasCount === 0 || result.invalidCanvases > 0) failures.push(`${label}: invalid ECharts canvas size`)
      if (runtimeErrors.length > 0) failures.push(`${label}: ${runtimeErrors.join(' | ')}`)
      await page.close()
    }
    await context.close()
  }
} finally {
  await browser.close()
  preview.kill()
}

if (failures.length > 0) {
  throw new Error(`Responsive checks failed:\n${failures.join('\n')}`)
}

console.log(`Responsive checks passed: ${routes.length} routes × ${viewports.length} viewports`)
