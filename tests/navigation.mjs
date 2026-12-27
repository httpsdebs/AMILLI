import { chromium } from 'playwright'
import assert from 'node:assert/strict'
import fs from 'node:fs'
const browser = await chromium.launch({
  channel: 'chrome',
  args: ['--enable-unsafe-swiftshader'],
})
const dir = 'docs/navegacao'
fs.mkdirSync(dir, { recursive: true })
try {
  for (const fallback of [true, false]) {
    const p = await browser.newPage({
      viewport: { width: 1200, height: 800 },
      reducedMotion: fallback ? 'reduce' : 'no-preference',
    })
    const errors = []
    p.on('pageerror', (e) => errors.push(e.message))
    p.on('console', (e) => {
      if (e.type() === 'error') errors.push(e.text())
    })
    if (!fallback)
      await p.addInitScript(() =>
        localStorage.setItem('amilli.quality', JSON.stringify('balanced')),
      )
    if (fallback)
      await p.addInitScript(() => {
        const get = HTMLCanvasElement.prototype.getContext
        HTMLCanvasElement.prototype.getContext = function (type, ...args) {
          return type.includes('webgl') ? null : get.call(this, type, ...args)
        }
      })
    await p.goto('http://localhost:5173/#revelacao')
    await p.waitForSelector('#loader', { state: 'hidden' })
    await p.waitForSelector('#reveal', { state: 'visible' })
    await p.waitForTimeout(2200)
    const snap = async (id) =>
      p.screenshot({
        path: dir + '/' + (fallback ? 'sem-gl' : 'webgl') + id + '.jpg',
      })
    await snap('produto')
    assert(await p.isVisible(fallback ? '#bottle' : '#model'))
    await p.click('#menu')
    await p.click('#panel a[href="#colecao"]')
    await p.keyboard.press('ArrowRight')
    await p.waitForURL('**/#velours')
    await p.goBack()
    await p.waitForSelector('#colecao h2:text("1712")')
    if (!fallback) {
      await p.click('#gift')
      for (const name of ['caixa', 'aberta', 'retirado', 'rotulo']) {
        await p.waitForTimeout(1100)
        await snap(name)
        if (name !== 'rotulo') await p.click('#advance')
      }
      await p.click('#exitGift')
      await p.click('.switch button:last-child')
      await p.waitForURL('**/#velours')
      await p.click('#view')
      await p.waitForSelector('.portrait canvas')
      await p.waitForTimeout(850)
      await snap('velours')
      await p.click('#view')
    }
    await p.click('#menu')
    await p.click('#panel a[href="#anatomia"]')
    await p.click('#nextNote')
    await p.click('#notes div button:nth-child(2)')
    await snap('notas')
    await p.click('#menu')
    await p.click('#panel a[href="#gesto"]')
    await p.click('#spray')
    await snap('borrifador')
    await p.click('#menu')
    await p.click('#motion')
    await p.keyboard.press('Escape')
    assert.deepEqual(errors, [])
    console.log({ fallback, errors })
    await p.close()
  }
} finally {
  await browser.close()
}
