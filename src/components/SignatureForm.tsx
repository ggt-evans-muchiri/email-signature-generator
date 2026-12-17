import { useMemo, useState } from 'react'
import type { FocusEvent, KeyboardEvent } from 'react'
import { Controller, useForm, useWatch } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import type { CountryCode } from 'libphonenumber-js'
import { FormField } from './FormField'
import { HowToAdd } from './HowToAdd'
import { PhoneCountryPicker } from './PhoneCountryPicker'
import { SignatureStudio } from './SignatureStudio'
import {
  REQUIRED_FIELDS,
  signatureFormDefaults,
  signatureFormSchema,
  type SignatureFormData,
  type SignatureFormInput,
} from '../schemas/signatureForm'
import { formatPhoneNumber, isPhoneCountryCode } from '../utils/phone'

type WatchedValues = Partial<SignatureFormInput>

const LOCKED_FIELDS = new Set<string>(REQUIRED_FIELDS)

// Shown in the live preview until the person fills the field in.
const PREVIEW_PLACEHOLDERS = {
  name: 'Your name',
  jobTitle: 'Job title',
  email: 'name@griffinglobaltech.com',
  phone: '000 000 0000',
}

function capitalizeWords(value: string) {
  return value.replace(/(^|[\s-])(\p{L})/gu, (_, separator: string, letter: string) =>
    `${separator}${letter.toUpperCase()}`,
  )
}

function capitalizeInput(event: { currentTarget: HTMLInputElement }) {
  event.currentTarget.value = capitalizeWords(event.currentTarget.value)
}

function canFormatPhone(phone: string, country: CountryCode) {
  try {
    formatPhoneNumber(phone, country)
    return true
  } catch {
    return false
  }
}

// The renderer needs a complete SignatureFormData. While the form is still being filled in,
// show what has been typed so far and a placeholder for everything else.
function buildPreviewDetails(values: WatchedValues): SignatureFormData {
  const firstName = values.firstName?.trim() ?? ''
  const surname = values.surname?.trim() ?? ''
  const hasName = Boolean(firstName || surname)
  const phoneCountry = isPhoneCountryCode(values.phoneCountry) ? values.phoneCountry : 'US'
  const phone = values.phone?.trim() ?? ''

  return {
    firstName: hasName ? firstName : PREVIEW_PLACEHOLDERS.name,
    surname: hasName ? surname : '',
    jobTitle: values.jobTitle?.trim() || PREVIEW_PLACEHOLDERS.jobTitle,
    email: values.email?.trim() || PREVIEW_PLACEHOLDERS.email,
    phone: phone && canFormatPhone(phone, phoneCountry) ? phone : PREVIEW_PLACEHOLDERS.phone,
    phoneCountry,
    linkedinUrl: '',
    calendarUrl: '',
  }
}

export function SignatureForm() {
  const {
    register,
    reset,
    trigger,
    control,
    formState: { errors },
  } = useForm<SignatureFormInput, unknown, SignatureFormData>({
    resolver: zodResolver(signatureFormSchema),
    defaultValues: signatureFormDefaults,
    mode: 'onTouched',
    reValidateMode: 'onChange',
  })

  const values = useWatch({ control }) as WatchedValues

  const readiness = useMemo(() => {
    const result = signatureFormSchema.safeParse(values)
    return result.success
      ? { details: result.data, previewDetails: result.data }
      : { details: null, previewDetails: buildPreviewDetails(values) }
  }, [values])

  // There is no submit step any more: Enter in a field checks every field at once, so people
  // can see everything that still needs fixing. The country search uses Enter itself.
  const validateOnEnter = (event: KeyboardEvent<HTMLFormElement>) => {
    if (event.key !== 'Enter' || event.defaultPrevented) return
    if (!(event.target instanceof HTMLInputElement)) return
    event.preventDefault()
    void trigger()
  }

  // Browsers (Edge "Saved info", Chrome) ignore autocomplete="off" on name, email and phone
  // fields. They do not offer saved info for a read-only field, so each field stays read-only
  // until it has focus, and locks again when focus leaves it.
  const [editingField, setEditingField] = useState<string | null>(null)
  const unlockFocusedField = (event: FocusEvent<HTMLFormElement>) => {
    if (event.target instanceof HTMLInputElement && LOCKED_FIELDS.has(event.target.id)) {
      setEditingField(event.target.id)
    }
  }
  const lockFields = () => setEditingField(null)

  return (
    <>
      <div className="workspace">
        <form
          className="card details-card"
          aria-labelledby="details-title"
          noValidate
          autoComplete="off"
          onSubmit={(event) => event.preventDefault()}
          onKeyDown={validateOnEnter}
          onFocus={unlockFocusedField}
          onBlur={lockFields}
        >
          <div className="card__body">
            <div className="card__heading">
              <h2 id="details-title">Your details</h2>
              <p>All five fields are required.</p>
            </div>

            <div className="form-grid">
              <FormField id="firstName" label="First name" error={errors.firstName?.message}>
                {(fieldProps) => (
                  <input
                    {...fieldProps}
                    {...register('firstName', { onChange: capitalizeInput })}
                    readOnly={editingField !== 'firstName'}
                    className="input"
                    autoComplete="off"
                    placeholder="Dan"
                  />
                )}
              </FormField>
              <FormField id="surname" label="Surname" error={errors.surname?.message}>
                {(fieldProps) => (
                  <input
                    {...fieldProps}
                    {...register('surname', { onChange: capitalizeInput })}
                    readOnly={editingField !== 'surname'}
                    className="input"
                    autoComplete="off"
                    placeholder="Hoover"
                  />
                )}
              </FormField>
            </div>

            <FormField id="jobTitle" label="Job title" error={errors.jobTitle?.message}>
              {(fieldProps) => (
                <input
                  {...fieldProps}
                  {...register('jobTitle', { onChange: capitalizeInput })}
                  readOnly={editingField !== 'jobTitle'}
                  className="input"
                  autoComplete="off"
                  placeholder="Chief Executive Officer"
                />
              )}
            </FormField>

            <FormField
              id="email"
              label="Work email"
              error={errors.email?.message}
              hint="Griffin or Jitu work address only."
            >
              {(fieldProps) => (
                <input
                  {...fieldProps}
                  {...register('email')}
                  readOnly={editingField !== 'email'}
                  className="input"
                  type="email"
                  inputMode="email"
                  autoComplete="off"
                  placeholder="name@griffinglobaltech.com"
                />
              )}
            </FormField>

            <FormField id="phone" label="Phone" error={errors.phone?.message}>
              {(fieldProps) => (
                <div className="phone-field">
                  <Controller
                    name="phoneCountry"
                    control={control}
                    render={({ field }) => (
                      <PhoneCountryPicker
                        value={field.value}
                        onChange={field.onChange}
                        describedBy={errors.phone ? 'phone-error' : undefined}
                        error={errors.phoneCountry?.message}
                      />
                    )}
                  />
                  <input
                    {...fieldProps}
                    {...register('phone')}
                    readOnly={editingField !== 'phone'}
                    className="input"
                    type="tel"
                    inputMode="tel"
                    autoComplete="off"
                    placeholder="678 261 8289"
                  />
                </div>
              )}
            </FormField>
          </div>

          <div className="card__footer">
            <span className="card__note">Company details are added for you.</span>
            <button
              type="button"
              className="btn btn--secondary"
              onClick={() => reset(signatureFormDefaults)}
            >
              Clear
            </button>
          </div>
        </form>

        <SignatureStudio
          details={readiness.details}
          previewDetails={readiness.previewDetails}
        />
      </div>

      <HowToAdd />
    </>
  )
}
