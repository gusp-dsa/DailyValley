import { test, expect } from '@playwright/test'

for (const width of [390, 1440]) {
  test('Cofre no Diário e no Centro em ' + width + 'px', async ({ page }, info) => {
    await page.setViewportSize({ width, height: 844 })
    await page.goto('/')
    const button = (name) => page.getByRole('button', { name, exact: true })
    await button('Pular guia').click()
    await button('Abrir meu diário').click()
    const annual = async () => {
      if (width < 925) await button('Ano 1').click()
    }
    await annual()
    const box = page.getByRole('checkbox', { name: 'Concluir o Cofre' })
    const progress = page.locator('#vault-progress')
    const wood = page.getByRole('checkbox', { name: 'Juntar 99 madeiras' })
    await wood.check()
    await expect(wood).toBeChecked()
    await expect(page.locator('.taskOpen').filter({ hasText: 'Juntar 99 madeiras' })).toContainText('99 de 99')
    await wood.uncheck()
    const values = ['2.500', '5.000', '10.000', '25.000']
    for (const [i, value] of values.entries()) {
      await expect(box).not.toBeChecked()
      await expect(progress).toContainText(i + ' de 4 · Pagar ' + value + ' ouros')
      await box.click()
      await expect(progress).toContainText(i + 1 + ' de 4')
      await expect(page.locator('main.diario')).toBeVisible()
      if (i === 1) {
        await page.reload()
        await annual()
      }
    }
    await expect(box).toBeChecked()
    await box.click()
    await expect(progress).toContainText('3 de 4 · Pagar 25.000 ouros')
    await progress.click()
    await button('Registrar 25.000 ouros').click()
    await expect(box).toBeChecked()
    await progress.click()
    await page.getByText('Ver pagamentos no Cofre', { exact: false }).click()
    await expect(page.locator('.bundleTop')).toContainText('4 de 4 pagamentos')
    await expect(button('Trocar conjunto')).toHaveCount(0)
    for (const value of values) await expect(button('Desfazer ' + value + ' ouros')).toBeVisible()
    await button('Desfazer 5.000 ouros').click()
    await expect(page.locator('.bundleTop')).toContainText('3 de 4 pagamentos')
    await button('Pagar 5.000 ouros').click()
    await button('Desfazer 2.500 ouros').click()
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width)
    await page.screenshot({ path: info.outputPath('cofre-' + width + '.png'), fullPage: true })
    await page.locator('nav a').first().click()
    await annual()
    await expect(progress).toContainText('3 de 4 · Pagar 2.500 ouros')
    await box.press('Space')
    await expect(box).toBeChecked()
  })
}
