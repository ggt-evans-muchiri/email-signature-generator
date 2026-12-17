import type { InputHTMLAttributes, ReactNode } from 'react'

type FieldRenderProps = Pick<
  InputHTMLAttributes<HTMLInputElement>,
  'id' | 'aria-invalid' | 'aria-describedby' | 'aria-required'
>

type FormFieldProps = {
  id: string
  label: string
  error?: string
  hint?: string
  children: (fieldProps: FieldRenderProps) => ReactNode
  className?: string
}

// Every field on this form is required, which the card says once ("All five fields are
// required."), so labels carry no asterisk.
export function FormField({ id, label, error, hint, children, className = '' }: FormFieldProps) {
  const describedBy = [hint ? `${id}-hint` : null, error ? `${id}-error` : null]
    .filter(Boolean)
    .join(' ')

  return (
    <div className={`field ${error ? 'has-error' : ''} ${className}`.trim()}>
      <label className="field__label" htmlFor={id}>
        {label}
      </label>
      {children({
        id,
        'aria-invalid': Boolean(error),
        'aria-describedby': describedBy || undefined,
        'aria-required': true,
      })}
      {hint ? (
        <p className="field__hint" id={`${id}-hint`}>
          {hint}
        </p>
      ) : null}
      {error ? (
        <p className="field__error" id={`${id}-error`} role="alert">
          {error}
        </p>
      ) : null}
    </div>
  )
}
