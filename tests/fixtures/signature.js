export const signatureFixture = Object.freeze({
  firstName: 'Ada',
  surname: 'Lovelace',
  jobTitle: 'Senior Product Engineer',
  email: 'ada.lovelace@griffinglobaltech.com',
  phone: '+1 (678) 261-8289',
})

export const invalidSignatureFixture = Object.freeze({
  firstName: ' Ada ',
  surname: ' Lovelace ',
  jobTitle: 'Senior Product Engineer',
  email: 'ada@example.com',
  phone: '12345',
})

export const validWhitespaceSignatureFixture = Object.freeze({
  firstName: ' Ada ',
  surname: ' Lovelace ',
  jobTitle: 'Senior Product Engineer',
  email: '  ADA.LOVELACE@GRIFFINGLOBALTECH.COM  ',
  phone: '  +1 (678) 261-8289  ',
})

export async function fillSignatureForm(page, overrides = {}) {
  const details = { ...signatureFixture, ...overrides }

  await typeInto(page.locator('#firstName'), details.firstName)
  await typeInto(page.locator('#surname'), details.surname)
  await typeInto(page.locator('#jobTitle'), details.jobTitle)
  await typeInto(page.locator('#email'), details.email)
  await typeInto(page.locator('#phone'), details.phone)
}

// The form keeps each field read-only until it has focus (this stops browser autofill),
// so put focus in the field first, as a person would by clicking or tabbing, then type.
export async function typeInto(field, value) {
  await field.focus()
  await field.fill(value)
}
