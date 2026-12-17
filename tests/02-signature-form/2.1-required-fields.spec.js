import { expect, test } from '@playwright/test'

test.describe('2.1.1-2.1.1: Verify each required field blocks submission when empty.', () => {
  test('requires every mandatory field before the signature can be exported', async ({ page }) => {
    await page.goto('/')

    await expect(page.getByRole('status')).toHaveText('')
    await expect(page.getByRole('button', { name: 'Copy signature' })).toBeDisabled()
    await expect(page.getByRole('button', { name: 'Download HTML' })).toBeDisabled()

    // Enter in any field checks the whole form.
    await page.locator('#firstName').press('Enter')

    await expect(page.locator('#firstName-error')).toHaveText('First name is required')
    await expect(page.locator('#surname-error')).toHaveText('Surname is required')
    await expect(page.locator('#jobTitle-error')).toHaveText('Job title is required')
    await expect(page.locator('#email-error')).toHaveText('Company email is required')
    await expect(page.locator('#phone-error')).toHaveText('Phone number is required')
  })
})
