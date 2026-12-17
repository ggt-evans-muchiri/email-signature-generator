import { expect, test } from '@playwright/test'
import { fillSignatureForm } from '../fixtures/signature'

const viewports = [
  { width: 320, height: 740 },
  { width: 360, height: 780 },
  { width: 390, height: 844 },
  { width: 768, height: 1024 },
  { width: 1024, height: 768 },
  { width: 1440, height: 900 },
]

async function expectNoHorizontalOverflow(page) {
  const dimensions = await page.evaluate(() => {
    const root = document.documentElement
    const overflowingElements = [...document.body.querySelectorAll('*')]
      .map((element) => {
        const bounds = element.getBoundingClientRect()
        return {
          element: `${element.tagName.toLowerCase()}${element.className ? `.${String(element.className).replaceAll(' ', '.')}` : ''}`,
          left: Math.round(bounds.left),
          right: Math.round(bounds.right),
          width: Math.round(bounds.width),
        }
      })
      .filter(({ left, right }) => left < 0 || right > window.innerWidth)
      .slice(0, 5)

    return {
      viewportWidth: window.innerWidth,
      rootWidth: root.clientWidth,
      rootScrollWidth: root.scrollWidth,
      bodyScrollWidth: document.body.scrollWidth,
      overflowingElements,
    }
  })

  expect(dimensions.rootScrollWidth, JSON.stringify(dimensions)).toBeLessThanOrEqual(
    dimensions.rootWidth,
  )
  expect(dimensions.bodyScrollWidth, JSON.stringify(dimensions)).toBeLessThanOrEqual(
    dimensions.rootWidth,
  )
}

// The spec asks for every label, hint and button to stay on one line.
async function expectSingleLineText(page) {
  const wrapped = await page
    .locator('label, .field__hint, button, .card__note')
    .evaluateAll((elements) =>
      elements
        .filter((element) => element.getClientRects().length > 0)
        .map((element) => {
          // Measure text only: icons and flags sit beside the text, not on another line.
          const tops = []
          const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT)
          while (walker.nextNode()) {
            const range = document.createRange()
            range.selectNodeContents(walker.currentNode)
            for (const rect of range.getClientRects()) {
              if (rect.width > 0 && rect.height > 0) tops.push(rect.top)
            }
          }
          const lines = tops.length ? 1 + tops.filter((top) => top - Math.min(...tops) > 4).length : 0
          return { text: element.textContent.trim(), lines }
        })
        .filter(({ text, lines }) => text && lines > 1),
    )

  expect(wrapped).toEqual([])
}

async function expectButtonsInsideViewport(page, width) {
  const outside = await page.locator('button').evaluateAll(
    (elements, viewportWidth) =>
      elements
        .map((element) => {
          const { left, right, width: buttonWidth } = element.getBoundingClientRect()
          return { name: element.textContent.trim() || element.getAttribute('aria-label'), left, right, buttonWidth }
        })
        .filter(({ buttonWidth, left, right }) => buttonWidth > 0 && (left < 0 || right > viewportWidth)),
    width,
  )

  expect(outside).toEqual([])
}

test.describe('5.2.1-5.2.x: Check the complete workflow at desktop, tablet, and mobile viewports.', () => {
  for (const viewport of viewports) {
    test(`keeps the workflow usable at ${viewport.width}px`, async ({ page }) => {
      await page.setViewportSize(viewport)
      await page.goto('/')

      await expect(page.getByRole('heading', { name: 'Create your email signature' })).toBeVisible()
      await expectNoHorizontalOverflow(page)
      await expectSingleLineText(page)
      await expectButtonsInsideViewport(page, viewport.width)

      const themeGroup = page.getByRole('group', { name: 'Theme' })
      const initialTheme = await page.locator('html').getAttribute('data-theme')
      const otherTheme = initialTheme === 'dark' ? 'light' : 'dark'
      const otherThemeButton = themeGroup.getByRole('button', { name: `${otherTheme === 'dark' ? 'Dark' : 'Light'} theme` })
      await expect(otherThemeButton).toHaveAttribute('aria-pressed', 'false')
      await otherThemeButton.click()
      await expect(otherThemeButton).toHaveAttribute('aria-pressed', 'true')
      await expect(page.locator('html')).toHaveAttribute('data-theme', otherTheme)

      const countryPickerTrigger = page.getByRole('button', { name: 'Choose country calling code' })
      await countryPickerTrigger.click()
      await expect(countryPickerTrigger).toHaveAttribute('aria-expanded', 'true')
      const countryMenu = page.locator('.phone-country-menu')
      await expect(countryMenu).toBeVisible()
      const menuBounds = await countryMenu.boundingBox()
      expect(menuBounds).not.toBeNull()
      expect(menuBounds.x).toBeGreaterThanOrEqual(0)
      expect(menuBounds.x + menuBounds.width).toBeLessThanOrEqual(viewport.width)
      await page.getByRole('combobox', { name: 'Search countries or calling codes' }).press('Escape')

      await fillSignatureForm(page)
      await expect(page.getByRole('status')).toHaveText('Ready')
      await expect(page.getByRole('button', { name: 'Download HTML' })).toBeEnabled()
      await expectNoHorizontalOverflow(page)

      // The signature scales down to fit instead of scrolling sideways.
      const mailBody = page.locator('.mail__body')
      const signatureFits = await mailBody.evaluate((body) => {
        const canvas = body.querySelector('canvas')
        return (
          body.scrollWidth <= body.clientWidth &&
          canvas.getBoundingClientRect().right <= body.getBoundingClientRect().right + 0.5
        )
      })
      expect(signatureFits).toBe(true)

      const darkInbox = page.getByRole('button', { name: 'Dark inbox' })
      await darkInbox.click()
      await expect(darkInbox).toHaveAttribute('aria-pressed', 'true')
      await expect(page.getByRole('button', { name: 'Light inbox' })).toHaveAttribute('aria-pressed', 'false')
      await expect(
        page.getByRole('img', { name: /^Dark inbox preview of the email signature for Ada Lovelace/ }),
      ).toBeVisible()

      await expect(page.getByRole('button', { name: 'Copy signature' })).toBeVisible()
      await expect(page.getByRole('button', { name: 'Clear' })).toBeVisible()
      await expectNoHorizontalOverflow(page)
      await expectSingleLineText(page)
      await expectButtonsInsideViewport(page, viewport.width)
    })
  }
})
