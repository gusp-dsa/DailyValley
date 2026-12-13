import { test, expect } from '@playwright/test'
for (const width of [1440, 390, 360, 1024]) {
  test('Layout e fluxos em ' + width + 'px', async ({ page }, info) => {
    const errors = []
    page.on('pageerror', (e) => errors.push(e.message))
    await page.setViewportSize({ width, height: width === 1440 ? 1000 : 844 })
    await page.goto('/')
    const capture = async (name) => {
      await page.evaluate(() => document.fonts.ready)
      const layout = await page.evaluate(() => [
        document.documentElement.scrollWidth,
        document.querySelector('h1').clientWidth,
      ])
      expect(layout[0]).toBeLessThanOrEqual(width)
      expect(layout[1]).toBeGreaterThan(40)
      await page.screenshot({ path: info.outputPath(name + '-' + width + '.png'), fullPage: true })
    }
    const btn = (name) => page.getByRole('button', { name, exact: true })
    const nav = (i) => page.locator('nav a').nth(i).click()
    const mobile = width <= 925
    await expect(page.locator('h1')).toHaveText('13 de primavera')
    await capture('diario')
    if (mobile) await btn('Primavera').click()
    await page.locator('.taskOpen').filter({ hasText: 'Guardar couve-flor' }).click()
    await capture('detalhes')
    await btn('Marcar como guardada').click()
    await nav(2)
    const slot = page.locator('.slot').filter({ hasText: 'Couve-flor' })
    await slot.getByText('Entregar', { exact: true }).click()
    await expect(page.locator('.bundleTop')).toContainText('2 de 4')
    await capture('centro')
    await slot.locator('.btn').click()
    await expect(page.locator('.bundleTop')).toContainText('1 de 4')
    await nav(1)
    await capture('calendario')
    await page.getByRole('button', { name: /^Dia 28/ }).click()
    await btn('Usar esta data').click()
    if (mobile) await btn('Ano 1').click()
    await page.locator('button:visible').filter({ hasText: 'Nova tarefa' }).click()
    await page.locator('[name=title]').fill('Construir silo')
    await page.locator('.editor .scope button').last().click()
    await capture('nova')
    await btn('Criar tarefa').click()
    await page.getByRole('checkbox', { name: 'Construir silo' }).check()
    await btn('Próximo dia').click()
    await page.reload()
    await expect(page.locator('h1')).toHaveText('1 de verão')
    if (mobile) await btn('Ano 1').click()
    await expect(page.getByRole('checkbox', { name: 'Construir silo' })).toBeChecked()
    await nav(3)
    await capture('ajustes')
    await btn('Começar do zero').click()
    await btn('Confirmar').click()
    await expect(page.locator('h1')).toHaveText('1 de primavera')
    expect(errors).toEqual([])
  })
}
test('Dados, preferências e clima', async ({ page }) => {
  await page.goto('/')
  const button = (name) => page.getByRole('button', { name, exact: true })
  await button('Alterar clima').click()
  await button('Chuva').click()
  await expect(page.getByText('Regar as plantações')).toHaveCount(0)
  await page.locator('nav a').last().click()
  await page.getByLabel('Nome da fazenda').fill('Fazenda das Flores')
  await button('Salvar alterações').click()
  await expect(page.locator('.farm')).toContainText('Fazenda das Flores')
  await page.locator('nav a').last().click()
  const download = page.waitForEvent('download')
  await button('Exportar cópia').click()
  const path = await (await download).path()
  await page
    .locator('#restore')
    .setInputFiles({
      name: 'invalido.json',
      mimeType: 'application/json',
      buffer: Buffer.from('{}'),
    })
  await expect(page.getByText('Arquivo inválido')).toBeVisible()
  await page.keyboard.press('Escape')
  await button('Começar do zero').click()
  await button('Confirmar').click()
  await page.locator('nav a').last().click()
  await page.locator('#restore').setInputFiles(path)
  await button('Confirmar').click()
  await expect(page.locator('h1')).toHaveText('13 de primavera')
  await expect(page.locator('.farm')).toContainText('Fazenda das Flores')
})
