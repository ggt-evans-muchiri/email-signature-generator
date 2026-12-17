import { test, expect } from '@playwright/test'

test.describe('5.4.1-5.4.x: Check the style switcher: default look, switching, and remembering the choice.', () => {
  test('5.4.1: shows the Corporate look first and stores nothing until a look is chosen', async ({ page }) => {
    await page.goto('/')

    await page.getByRole('button', { name: 'Change style' }).click()
    const styleGroup = page.getByRole('group', { name: 'Style' })
    await expect(page.locator('html')).toHaveAttribute('data-style', 'corporate')
    await expect(styleGroup.getByRole('button', { name: 'Corporate' })).toHaveAttribute('aria-pressed', 'true')
    await expect(styleGroup.getByRole('button')).toHaveCount(5)
    expect(await page.evaluate(() => localStorage.getItem('ggt-style'))).toBeNull()
  })

  test('5.4.2: switches look and remembers it after a reload', async ({ page }) => {
    await page.goto('/')

    await page.getByRole('button', { name: 'Change style' }).click()
    const styleGroup = page.getByRole('group', { name: 'Style' })
    for (const [label, id] of [['Sticker', 'sticker'], ['Soft', 'soft'], ['Lime', 'lime'], ['Classic', 'classic']]) {
      const button = styleGroup.getByRole('button', { name: label })
      await button.click()
      await expect(button).toHaveAttribute('aria-pressed', 'true')
      await expect(page.locator('html')).toHaveAttribute('data-style', id)
    }

    await styleGroup.getByRole('button', { name: 'Sticker' }).click()
    await page.reload()
    await expect(page.locator('html')).toHaveAttribute('data-style', 'sticker')
    await expect(page.getByRole('group', { name: 'Style' })).toBeHidden()
    await page.getByRole('button', { name: 'Change style' }).click()
    await expect(page.getByRole('group', { name: 'Style' }).getByRole('button', { name: 'Sticker' })).toHaveAttribute('aria-pressed', 'true')
    await page.keyboard.press('Escape')
    await expect(page.getByRole('group', { name: 'Style' })).toBeHidden()
  })

  test('5.4.3: falls back to Corporate when the stored look is unknown', async ({ page }) => {
    await page.addInitScript(() => localStorage.setItem('ggt-style', 'nope'))
    await page.goto('/')
    await expect(page.locator('html')).toHaveAttribute('data-style', 'corporate')
  })

  test('5.4.4: hovering opens the switcher and previews a look without choosing it', async ({ page, isMobile }) => {
    test.skip(isMobile, 'Hover needs a mouse.')
    await page.goto('/')

    await page.getByRole('button', { name: 'Change style' }).hover()
    const styleGroup = page.getByRole('group', { name: 'Style' })
    await expect(styleGroup).toBeVisible()

    await styleGroup.getByRole('button', { name: 'Soft' }).hover()
    await expect(page.locator('html')).toHaveAttribute('data-style', 'soft')
    await expect(styleGroup.getByRole('button', { name: 'Corporate' })).toHaveAttribute('aria-pressed', 'true')
    expect(await page.evaluate(() => localStorage.getItem('ggt-style'))).toBeNull()

    await page.mouse.move(10, 10)
    await expect(page.locator('html')).toHaveAttribute('data-style', 'corporate')
    await expect(styleGroup).toBeHidden()
  })
})
