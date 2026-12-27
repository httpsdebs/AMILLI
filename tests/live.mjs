import { chromium } from 'playwright'
import assert from 'node:assert/strict'
import fs from 'node:fs'
const base = new URL(
  process.env.SITE_URL || 'https://httpsdebs.github.io/AMILLI/',
)
assert.equal(base.protocol, 'https:')
assert.equal(base.pathname.replace(/\/$/, ''), '/AMILLI')
fs.mkdirSync('test-results', { recursive: true })
const browser = await chromium.launch({
  channel: process.env.CHROME_CHANNEL || undefined,
  args: ['--enable-unsafe-swiftshader', '--use-angle=swiftshader'],
})
try {
  for (const [width, height] of [
    [390, 844],
    [1366, 768],
    [320, 640],
  ]) {
    const page = await browser.newPage({
      viewport: { width, height },
      hasTouch: width < 700,
    })
    const errors = []
    page.on('pageerror', (e) => errors.push(e.message))
    page.on('response', (r) => {
      if (r.status() >= 400) errors.push(r.url())
    })
    page.on('console', (m) => {
      if (m.type() === 'error') errors.push(m.text())
    })
    await page.addInitScript(() =>
      localStorage.setItem('amilli.quality', JSON.stringify('balanced')),
    )
    const response = await page.goto(base.href, {
      waitUntil: 'domcontentloaded',
    })
    assert(response.ok())
    await page.waitForSelector('#loader', { state: 'hidden' })
    for (const hash of ['inicio', 'desabrochar', 'revelacao', 'colecao']) {
      await page.evaluate((hash) => {
        location.hash = hash
      }, hash)
      if (hash === 'desabrochar' || hash === 'revelacao') {
        await page.waitForFunction(() => {
          const canvas = document.querySelector('#model')
          return (
            !canvas.hidden &&
            canvas.width !== 300 &&
            canvas.getContext('webgl2') &&
            !canvas.getContext('webgl2').isContextLost()
          )
        })
      }
      if (hash === 'revelacao') {
        await page.click('#cap')
        await page.waitForFunction(() =>
          document.querySelector('#cap').textContent.includes('Recolocar'),
        )
        await page.click('#rotate')
      }
      if (hash === 'colecao') {
        await page.click('#gift')
        await page.click('#advance')
        await page.waitForSelector('.portrait canvas', { state: 'visible' })
        await page.waitForTimeout(1200)
      }
      await page.waitForTimeout(500)
      await page.screenshot({
        path: 'test-results/' + width + '-' + hash + '.png',
      })
      assert(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
      )
    }
    assert.deepEqual(errors, [])
    await page.close()
  }
} finally {
  await browser.close()
}
