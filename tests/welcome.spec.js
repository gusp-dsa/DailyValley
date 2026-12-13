import { test, expect } from '@playwright/test'
import { fresh, key } from '../src/model.js'

for (const width of [320, 390, 1440]) {
  test('Guia e início sem dados de exemplo em ' + width + 'px', async ({ page }, info) => {
    await page.setViewportSize({ width, height: width === 1440 ? 1000 : 740 })
    await page.goto('/')
    const button = (name) => page.getByRole('button', { name })
    const heading = page.locator('h1')
    const checkStep = async (index) => {
      await expect(page.getByText('Etapa ' + index + ' de 4')).toBeVisible()
      await page.evaluate(() => document.fonts.ready)
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width)
      await page.screenshot({
        path: info.outputPath('guia-' + index + '-' + width + '.png'),
        animations: 'disabled',
        fullPage: true,
      })
    }

    await checkStep(1)
    await expect(heading).toContainText('Boas-vindas')
    await button('Continuar').click()
    await checkStep(2)
    await button('Continuar').click()
    await checkStep(3)
    await button('Guardar').click()
    await button('Entregar').click()
    await expect(page.getByText('Entregue', { exact: true })).toBeVisible()
    await button('Configurar fazenda').click()
    await checkStep(4)

    const name = page.getByLabel('Nome da fazenda')
    await name.fill('   ')
    await expect(button('Abrir meu diário')).toBeDisabled()
    await name.fill('  Fazenda Cerejeira  ')
    await page.getByRole('switch', { name: 'Mostrar sugestões' }).uncheck()
    await button('Voltar').click()
    await button('Configurar fazenda').click()
    await expect(name).toHaveValue('  Fazenda Cerejeira  ')
    await expect(page.getByRole('switch', { name: 'Mostrar sugestões' })).not.toBeChecked()
    await button('Abrir meu diário').click()
    await expect(heading).toHaveText('1 de primavera')
    await expect(page.locator('.task input:checked')).toHaveCount(0)
    const data = await page.evaluate((k) => JSON.parse(localStorage.getItem(k)), key)
    expect(data).toMatchObject({
      date: 1, name: 'Fazenda Cerejeira', tips: false, demo: false, climate: { 1: 'Ensolarado' },
    })
    expect(data.delivered).toEqual({})
    expect(data.qty).toEqual({})
    await page.reload()
    await expect(heading).toHaveText('1 de primavera')
    await expect(page.locator('.welcome')).toHaveCount(0)
    await button('Próximo dia').click()
    await page.reload()
    await expect(heading).toHaveText('2 de primavera')
  })
}

test('Respeita o progresso de uma fazenda anterior ao guia', async ({ page }) => {
  const saved = { ...fresh(true), name: 'Vale antigo', date: 38 }
  await page.addInitScript(({ key, saved }) => {
    localStorage.setItem(key, JSON.stringify(saved))
  }, { key, saved })
  await page.goto('/')
  await expect(page.locator('h1')).toHaveText('10 de verão')
  await expect(page.locator('.farm')).toContainText('Vale antigo')
  await expect(page.locator('.welcome')).toHaveCount(0)
  expect(await page.evaluate((k) => JSON.parse(localStorage.getItem(k)), key)).toEqual(saved)
})

test('Uma segunda aba não substitui a fazenda recém-criada', async ({ page, context }) => {
  const other = await context.newPage()
  for (const tab of [page, other]) {
    await tab.goto('/')
    await tab.getByText('Pular guia').click()
  }
  await page.getByLabel('Nome da fazenda').fill('Fazenda Canela')
  await page.getByText('Abrir meu diário').click()
  await page.getByRole('button', { name: 'Próximo dia' }).click()
  await other.getByText('Abrir meu diário').click()
  await expect(other.locator('h1')).toHaveText('2 de primavera')
  await expect(other.locator('.farm')).toContainText('Fazenda Canela')
})
