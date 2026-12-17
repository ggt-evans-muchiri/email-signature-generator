import { expect, test } from '@playwright/test'

import { fillSignatureForm, typeInto, signatureFixture } from '../fixtures/signature'

test.describe('2.3.1-2.3.2: Check valid details unlock export, incomplete details block it, and validation messages help.', () => {
  test('2.3.1: valid details make the signature ready and show it in the preview', async ({ page }) => {
    await page.goto('/')

    await fillSignatureForm(page)

    await expect(page.getByRole('status')).toHaveText('Ready')
    await expect(page.getByRole('button', { name: 'Download HTML' })).toBeEnabled()
    await expect(
      page.getByRole('img', {
        name: `Light inbox preview of the email signature for ${signatureFixture.firstName} ${signatureFixture.surname}, ${signatureFixture.jobTitle}`,
      }),
    ).toBeVisible()
  })

  test('2.3.2: blocks export and shows no status while the form is incomplete', async ({ page }) => {
    await page.goto('/')

    await typeInto(page.locator('#firstName'), signatureFixture.firstName)
    await typeInto(page.locator('#surname'), signatureFixture.surname)
    await typeInto(page.locator('#email'), signatureFixture.email)

    await expect(page.getByRole('status')).toHaveText('')
    await expect(page.getByRole('button', { name: 'Copy signature' })).toBeDisabled()
    await expect(page.getByRole('button', { name: 'Download HTML' })).toBeDisabled()

    await page.locator('#email').press('Enter')

    await expect(page.locator('#jobTitle-error')).toHaveText('Job title is required')
    await expect(page.locator('#phone-error')).toHaveText('Phone number is required')
    await expect(page.locator('#firstName-error')).toHaveCount(0)
    await expect(page.locator('#surname-error')).toHaveCount(0)
    await expect(page.locator('#email-error')).toHaveCount(0)
  })
})
