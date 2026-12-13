import { test, expect } from '@playwright/test'

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    window.pops = []
    const start = AudioBufferSourceNode.prototype.start
    AudioBufferSourceNode.prototype.start = function (...args) {
      window.pops.push(this.buffer.duration)
      return start.apply(this, args)
    }
  })
  await page.goto('/')
  await page.getByRole('button', { name: 'Pular guia' }).click()
  await page.getByRole('button', { name: 'Abrir meu diário' }).click()
  await page.waitForSelector('main.diario')
  await page.evaluate(() => { window.pops = [] })
})

test('um som por acionamento, com preferência independente da fazenda', async ({ page }) => {
  const sounds = () => page.evaluate(() => window.pops)
  const next = page.getByRole('button', { name: 'Próximo dia' })
  await next.hover()
  expect(await sounds()).toEqual([])
  await page.mouse.down()
  expect(await sounds()).toHaveLength(1)
  await page.mouse.up()
  await expect(page.locator('h1')).toHaveText('2 de primavera')
  expect(await sounds()).toHaveLength(1)
  await next.press('Enter')
  expect(await sounds()).toHaveLength(2)
  await page.locator('.task input').first().click()
  const played = await sounds()
  expect(played).toHaveLength(3)
  expect(played[2]).toBeLessThan(played[0])
  await page.locator('nav a').last().click()
  const sound = page.getByRole('switch', { name: 'Som dos botões' })
  await sound.uncheck()
  await page.getByRole('switch', { name: 'Animações da paisagem' }).uncheck()
  await page.reload()
  await expect(sound).not.toBeChecked()
  await expect(page.locator('.breeze')).toHaveCount(0)
  await page.locator('nav a').first().click()
  await next.click()
  expect(await sounds()).toHaveLength(0)
  await page.locator('nav a').last().click()
  await sound.check()
  expect(await sounds()).toHaveLength(1)
})

test.describe('Celular', () => {
  test.use({ hasTouch: true, viewport: { width: 390, height: 844 } })
  test('som no toque, sem disparo no início de uma rolagem', async ({ page }) => {
    const next = page.getByRole('button', { name: 'Próximo dia' })
    await next.dispatchEvent('pointerdown', { pointerType: 'touch', isPrimary: true })
    await next.dispatchEvent('pointercancel', { pointerType: 'touch' })
    expect(await page.evaluate(() => window.pops.length)).toBe(0)
    await next.tap()
    expect(await page.evaluate(() => window.pops.length)).toBe(1)
  })
})

test('paisagem animada respeita a redução de movimento', async ({ page }) => {
  const scene = page.locator('.breeze')
  await expect(page.locator('.petal').first()).toHaveCSS('animation-name', 'drift')
  await expect(scene).toHaveCSS('pointer-events', 'none')
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await expect(scene).toBeHidden()
  await expect(page.locator('.arrows .btn').first()).toHaveCSS('transition-duration', '0s')
})
