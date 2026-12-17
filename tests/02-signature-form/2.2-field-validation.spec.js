import { expect, test } from '@playwright/test'

import { fillSignatureForm, typeInto, invalidSignatureFixture, validWhitespaceSignatureFixture } from '../fixtures/signature'

test.describe('2.2.1-2.2.1: Validate email format and company domain, phone format, whitespace, and accepted input.', () => {
  test('keeps paired inputs aligned when one field displays a validation error', async ({ page }) => {
    await page.setViewportSize({ width: 1024, height: 900 })
    await page.goto('/')
    await fillSignatureForm(page)

    const firstName = page.locator('#firstName')
    const surname = page.locator('#surname')
    const getTop = async (locator) => (await locator.boundingBox()).y
    const initialTopDifference = Math.abs((await getTop(firstName)) - (await getTop(surname)))
    expect(initialTopDifference).toBeLessThan(1)

    await typeInto(firstName, '')
    await firstName.blur()
    await expect(page.locator('#firstName-error')).toBeVisible()

    const topDifferenceAfterError = Math.abs((await getTop(firstName)) - (await getTop(surname)))
    expect(topDifferenceAfterError).toBeLessThan(1)
  })

  test('rejects numeric-only job titles but accepts titles containing numbers', async ({ page }) => {
    await page.goto('/')

    await fillSignatureForm(page, { jobTitle: '12345' })
    await page.locator('#jobTitle').blur()

    await expect(page.locator('#jobTitle-error')).toHaveText('Job title must include at least one letter')
    await expect(page.getByRole('status')).toHaveText('')
    await expect(page.getByRole('button', { name: 'Download HTML' })).toBeDisabled()

    await typeInto(page.locator('#jobTitle'), 'VP 2')

    await expect(page.locator('#jobTitle-error')).toHaveCount(0)
    await expect(page.getByRole('status')).toHaveText('Ready')
    await expect(page.getByRole('button', { name: 'Download HTML' })).toBeEnabled()
  })

  test('flags invalid values and accepts valid values with extra whitespace', async ({ page }) => {
    await page.goto('/')

    await fillSignatureForm(page, invalidSignatureFixture)
    await page.locator('#phone').press('Enter')

    await expect(page.locator('#email-error')).toHaveText(
      'Use your @griffinglobaltech.com or @thejitu.com email',
    )
    await expect(page.locator('#phone-error')).toHaveText(
      'Enter a valid phone number for the selected country',
    )
    await expect(page.getByRole('status')).toHaveText('')
    await expect(page.getByRole('button', { name: 'Download HTML' })).toBeDisabled()

    await fillSignatureForm(page, validWhitespaceSignatureFixture)
    await page.locator('#firstName').blur()
    await page.locator('#surname').blur()
    await page.locator('#jobTitle').blur()
    await page.locator('#email').blur()
    await page.locator('#phone').blur()

    await expect(page.locator('#email-error')).toHaveCount(0)
    await expect(page.locator('#phone-error')).toHaveCount(0)
    await expect(page.getByRole('status')).toHaveText('Ready')
    // The preview uses the trimmed values.
    await expect(
      page.getByRole('img', {
        name: 'Light inbox preview of the email signature for Ada Lovelace, Senior Product Engineer',
      }),
    ).toBeVisible()
  })

  test('accepts a thejitu.com company email', async ({ page }) => {
    await page.goto('/')

    await fillSignatureForm(page, { email: 'ada.lovelace@thejitu.com' })
    await page.locator('#email').blur()

    await expect(page.locator('#email')).toHaveAttribute('aria-invalid', 'false')
    await expect(page.locator('#email-error')).toHaveCount(0)
    await expect(page.getByRole('status')).toHaveText('Ready')
    await expect(page.getByRole('button', { name: 'Download HTML' })).toBeEnabled()
  })
})
