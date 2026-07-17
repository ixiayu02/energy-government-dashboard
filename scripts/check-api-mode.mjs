import { spawn } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import { chromium } from 'playwright'

const host = '127.0.0.1'
const port = 4174
const baseUrl = `http://${host}:${port}`
const viteBin = fileURLToPath(new URL('../node_modules/vite/bin/vite.js', import.meta.url))
const routes = ['/', '/tax-electric', '/production', '/sales', '/confidence', '/economy']

function runVite(args, dataMode) {
  return new Promise((resolve, reject) => {
    const child = spawn(process.execPath, [viteBin, ...args], {
      env: { ...process.env, VITE_DATA_MODE: dataMode, VITE_API_BASE_URL: '/api' },
      stdio: 'ignore',
    })
    child.on('error', reject)
    child.on('exit', (code) => code === 0 ? resolve() : reject(new Error(`Vite ${args[0]} exited with ${code}`)))
  })
}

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
  throw new Error('API-mode preview did not start in time')
}

let preview
let browser
let failure

try {
  await runVite(['build'], 'api')
  preview = spawn(process.execPath, [viteBin, 'preview', '--host', host, '--port', String(port), '--strictPort'], {
    stdio: 'ignore',
  })
  await waitForServer()
  browser = await chromium.launch({ headless: true })
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } })
  for (const route of routes) {
    const page = await context.newPage()
    await page.goto(`${baseUrl}${route}`, { waitUntil: 'networkidle' })
    const errorState = page.locator('.data-state--error')
    await errorState.waitFor({ state: 'visible', timeout: 10_000 })
    const message = await errorState.textContent()
    if (!message?.includes('数据加载失败') || !message.includes('HTTP 404')) {
      throw new Error(`${route} did not expose the expected API error state`)
    }
    if (await errorState.getByRole('button', { name: '重新加载' }).count() !== 1) {
      throw new Error(`${route} is missing the retry action`)
    }
    await page.close()
  }
  await context.close()
} catch (error) {
  failure = error
} finally {
  await browser?.close()
  preview?.kill()
  await runVite(['build'], 'mock')
}

if (failure) throw failure
console.log(`API-mode error-state checks passed: ${routes.length} routes; Mock build restored`)
