import { useEffect, useState } from 'react'
import type { SignatureMode } from '../config/signature'
import { createLogoDataUrl } from '../services/signatureRenderer'

type GriffinLogoProps = {
  /** Match the app theme: the dark logo is a little brighter. */
  mode: SignatureMode
}

// The same logo the signature uses, drawn by the signature renderer. Until it is ready
// (or if canvas fails), the GRIFFIN wordmark stands in.
export function GriffinLogo({ mode }: GriffinLogoProps) {
  const [logo, setLogo] = useState<string | null>(null)

  useEffect(() => {
    let cancelled = false
    createLogoDataUrl({ mode, scale: 3 })
      .then(({ dataUrl }) => {
        if (!cancelled) setLogo(dataUrl)
      })
      .catch(() => {
        // Keep the wordmark.
      })
    return () => {
      cancelled = true
    }
  }, [mode])

  if (!logo) {
    return (
      <div className="wordmark" role="img" aria-label="Griffin Global Technologies">
        GRIFFIN
      </div>
    )
  }

  return <img className="site-logo" src={logo} alt="Griffin Global Technologies" />
}
