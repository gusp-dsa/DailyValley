import { test, expect } from '@playwright/test'
import { bundles } from '../src/catalog.js'
import { fresh, key, changeItem } from '../src/model.js'

for (const width of [320, 390, 1440]) {
  test('Guia, busca e entrega de outra estação em ' + width + 'px', async ({ page }, info) => {
    await page.setViewportSize({ width, height: 844 })
    await page.goto('/')
    const btn = (name) => page.getByRole('button', { name, exact: true })
    const capture = async (label) => {
      await page.evaluate(() => document.fonts.ready)
      const fits = await page.evaluate(() => {
        const target = document.querySelector('dialog .paper') || document.documentElement
        return target.scrollWidth <= target.clientWidth + 1
      })
      expect(fits).toBe(true)
      await page.screenshot({ path: info.outputPath(label + '.png'), animations: 'disabled' })
    }
    await btn('Pular guia').click()
    await btn('Abrir meu diário').click()
    await page.getByText('Guia do Ano 1', { exact: false }).first().click()
    await capture('guia')
    await page.locator('dialog').getByRole('checkbox', { name: 'Conferir as opções do jogo' }).check()
    await btn('Fechar').click()
    await expect(page.getByRole('checkbox', { name: 'Conferir as opções do jogo' })).toBeChecked()
    if (width < 925) await btn('Primavera').click()
    await page.locator('.group1 summary').filter({ hasText: 'Recursos de primavera' }).click()
    await page.getByRole('checkbox', { name: 'Guardar narciso' }).check()
    await capture('tarefas')
    await btn('Buscar item').click()
    const search = page.getByLabel('Buscar por item ou conjunto')
    await search.fill('maca')
    await expect(page.locator('.find-item').filter({ hasText: 'Maçã' })).toHaveCount(2)
    await search.fill('repolho roxo')
    await capture('busca')
    await page.locator('.find-item').click()
    await expect(page.locator('dialog')).toContainText('19 de verão')
    await capture('ficha')
    await btn('Já entreguei').click()
    await expect(page.locator('.bundleTop')).toContainText('1 de 6')
    await btn('Buscar item').click()
    await btn('Guardados').click()
    await page.locator('.find-item').filter({ hasText: 'Narciso' }).click()
    await btn('Já entreguei').click()
    await expect(page.locator('.bundleTop')).toContainText('1 de 4')
    await page.reload()
    const data = await page.evaluate((k) => JSON.parse(localStorage.getItem(k)), key)
    expect(data.delivered).toEqual({ 'b22-5': true, 'b0-1': true })
    expect(data.qty.route).toBe(1)
  })
}

test('restauração com as opções necessárias e retorno a 29 ao desfazer', async ({ page }) => {
  const farm = fresh()
  for (const b of bundles) {
    for (const item of b.items.slice(0, b.need)) changeItem(farm, item.id, 'deliver')
  }
  await page.addInitScript(({ key, farm }) => localStorage.setItem(key, JSON.stringify(farm)), { key, farm })
  await page.goto('/#centro')
  await expect(page.locator('.restored')).toBeVisible()
  await page.locator('.slot .btn').first().click()
  await expect(page.locator('.restored')).toHaveCount(0)
  await expect(page.locator('.summary')).toContainText('29 / 30')
})
