import { expect, test } from '@playwright/test'

import { fillSignatureForm, typeInto, signatureFixture } from '../fixtures/signature'

const previewName = (inbox, who) =>
  `${inbox} inbox preview of the email signature for ${who}`

test.describe('2.4.1-2.4.x: Check the one-screen flow: live preview, clear, export feedback, and email app steps.', () => {
  test.beforeEach(async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 1000 })
    await page.goto('/')
  })

  test('2.4.1: updates the preview as the person types, with placeholders for empty fields', async ({ page }) => {
    await expect(page.getByRole('img', { name: previewName('Light', 'Your name, Job title') })).toBeVisible()

    await typeInto(page.locator('#firstName'), 'ada')
    await expect(page.getByRole('img', { name: previewName('Light', 'Ada, Job title') })).toBeVisible()

    await typeInto(page.locator('#surname'), 'lovelace')
    await typeInto(page.locator('#jobTitle'), 'engineer')
    await expect(page.getByRole('img', { name: previewName('Light', 'Ada Lovelace, Engineer') })).toBeVisible()
  })

  test('2.4.2: Clear empties every field and blocks export again', async ({ page }) => {
    await fillSignatureForm(page)
    await expect(page.getByRole('status')).toHaveText('Ready')

    await page.getByRole('button', { name: 'Clear' }).click()

    for (const id of ['firstName', 'surname', 'jobTitle', 'email', 'phone']) {
      await expect(page.locator(`#${id}`)).toHaveValue('')
    }
    await expect(page.getByRole('status')).toHaveText('')
    await expect(page.getByRole('button', { name: 'Download HTML' })).toBeDisabled()
    await expect(page.getByRole('img', { name: previewName('Light', 'Your name, Job title') })).toBeVisible()
  })

  test('2.4.3: offers no image download, only exports that keep links clickable', async ({ page }) => {
    // A short email keeps the signature narrow enough to preview at real size.
    await fillSignatureForm(page, { email: 'ada@thejitu.com' })
    await page.getByRole('button', { name: 'Dark inbox' }).click()
    await expect(page.locator('.preview-note')).toHaveText(
      /^Real size · \d+ × \d+ px · text and links stay clickable$/,
    )
    await expect(page.getByRole('button', { name: /PNG/ })).toHaveCount(0)
    await expect(page.getByRole('combobox', { name: 'Download format' })).toHaveCount(0)

    // The inbox switch only changes the preview: the file is the same HTML.
    const downloadPromise = page.waitForEvent('download')
    await page.getByRole('button', { name: 'Download HTML' }).click()
    const download = await downloadPromise

    expect(download.suggestedFilename()).toBe('griffin-signature-ada-lovelace.html')
    await expect(page.getByRole('status')).toHaveText('HTML saved to downloads')

    // Editing the details clears the old confirmation.
    await typeInto(page.locator('#jobTitle'), 'Principal Engineer')
    await expect(page.getByRole('status')).toHaveText('Ready')
  })

  test('2.4.6: downloads the signature as an HTML file with black text, live links and the logo', async ({ page }) => {
    await fillSignatureForm(page)

    const downloadPromise = page.waitForEvent('download')
    await page.getByRole('button', { name: 'Download HTML' }).click()
    const download = await downloadPromise

    expect(download.suggestedFilename()).toBe('griffin-signature-ada-lovelace.html')
    await expect(page.getByRole('status')).toHaveText('HTML saved to downloads')

    const stream = await download.createReadStream()
    const chunks = []
    for await (const chunk of stream) chunks.push(chunk)
    const html = Buffer.concat(chunks).toString('utf8')

    expect(html).toMatch(/^<!doctype html>/)
    expect(html).toContain('Ada Lovelace')
    expect(html).toContain(signatureFixture.jobTitle)
    expect(html).toContain(`href="mailto:${signatureFixture.email}"`)
    expect(html).toContain('href="https://griffinglobaltech.com"')
    expect(html).toContain('src="data:image/png;base64,')

    // Text and links are plain black (no green), so dark-mode inboxes can turn them light.
    const textColours = [...html.matchAll(/(?<![-\w])color:\s*(#[0-9a-f]{3,6})/gi)].map((match) => match[1].toLowerCase())
    expect(textColours.length).toBeGreaterThan(0)
    expect(new Set(textColours)).toEqual(new Set(['#000000']))
  })

  test.describe('clipboard', () => {
    // Decided before beforeEach runs, so other browsers skip without loading the page.
    test.skip(({ browserName }) => browserName !== 'chromium', 'Only Chromium lets Playwright grant clipboard access.')

    test('2.4.4: copies the signature and shows "Copied" for a moment', async ({ page, context }) => {
      await context.grantPermissions(['clipboard-read', 'clipboard-write'])

      await fillSignatureForm(page)
      await page.getByRole('button', { name: 'Copy signature' }).click()

      await expect(page.getByRole('button', { name: 'Copied' })).toBeVisible()
      await expect(page.getByRole('status')).toHaveText('Copied to clipboard')
      const copiedText = await page.evaluate(() => navigator.clipboard.readText())
      expect(copiedText).toContain(`${signatureFixture.firstName} ${signatureFixture.surname}`)
      expect(copiedText).toContain(signatureFixture.email)

      await expect(page.getByRole('button', { name: 'Copy signature' })).toBeVisible({ timeout: 5000 })
      await expect(page.getByRole('status')).toHaveText('Ready')
    })
  })

  test('2.4.5: shows Gmail and Outlook steps', async ({ page }) => {
    const emailApp = page.getByRole('group', { name: 'Email app' })
    const steps = page.locator('.steps li')

    await expect(emailApp.getByRole('button', { name: 'Gmail' })).toHaveAttribute('aria-pressed', 'true')
    await expect(steps).toHaveText([
      /Copy your signature\./,
      /In Gmail, open Settings, then See all settings\./,
      /Scroll to Signature, paste it in, and save\./,
    ])

    await emailApp.getByRole('button', { name: 'Outlook' }).click()

    await expect(emailApp.getByRole('button', { name: 'Outlook' })).toHaveAttribute('aria-pressed', 'true')
    await expect(emailApp.getByRole('button', { name: 'Gmail' })).toHaveAttribute('aria-pressed', 'false')
    await expect(steps).toHaveText([
      /Copy your signature\./,
      /In Outlook, open Settings, then Account, then Signatures\./,
      /Paste it in and save\./,
    ])
  })
})
