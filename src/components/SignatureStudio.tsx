import { useEffect, useRef, useState } from 'react'
import type { SignatureMode } from '../config/signature'
import type { SignatureFormData } from '../schemas/signatureForm'
import {
  createLogoDataUrl,
  downloadBlob,
  loadSignatureFonts,
  renderSignature,
  signatureFileName,
} from '../services/signatureRenderer'
import { buildSignatureHtml } from '../services/signatureHtml'
import { canCopySignature, copySignature } from '../services/signatureActions'
import './SignatureStudio.css'

const FLASH_MS = 2500

// The same signature Copy puts on the clipboard (light logo at 2x, live text and links),
// wrapped in a small page so the file opens in a browser.
async function createSignatureHtmlFile(details: SignatureFormData) {
  const { dataUrl, size } = await createLogoDataUrl({ mode: 'light', scale: 2 })
  const fullName = `${details.firstName} ${details.surname}`.trim().replace(/[<>&]/g, '')
  const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>Email signature: ${fullName}</title>
</head>
<body>
${buildSignatureHtml(details, { src: dataUrl, ...size })}
</body>
</html>
`
  return new Blob([html], { type: 'text/html' })
}

// Reuses the existing file naming, e.g. griffin-signature-ada-lovelace.html.
const htmlFileName = (details: SignatureFormData) =>
  signatureFileName(details, { mode: 'light', scale: 1 }).replace(/-light\.png$/, '.html')

const INBOXES: { mode: SignatureMode; label: string }[] = [
  { mode: 'light', label: 'Light inbox' },
  { mode: 'dark', label: 'Dark inbox' },
]

type SignatureStudioProps = {
  /** Validated details, or null while the form is incomplete or invalid. */
  details: SignatureFormData | null
  /** What to draw in the preview: the details, or placeholders for missing fields. */
  previewDetails: SignatureFormData
}

type SignatureSize = {
  width: number
  height: number
}

// A notice belongs to the details it was about, so editing the form clears it.
type Notice = {
  kind: 'busy' | 'copied' | 'saved' | 'error'
  text: string
  details: SignatureFormData
}

export function SignatureStudio({ details, previewDetails }: SignatureStudioProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const mailBodyRef = useRef<HTMLDivElement>(null)
  // Most inboxes are light, and this app's own theme says nothing about the recipient's.
  const [mode, setMode] = useState<SignatureMode>('light')
  const [fontsReady, setFontsReady] = useState(false)
  const [size, setSize] = useState<SignatureSize | null>(null)
  const [availableWidth, setAvailableWidth] = useState<number | null>(null)
  const [notice, setNotice] = useState<Notice | null>(null)

  const currentNotice = notice && details && notice.details === details ? notice : null
  const busy = currentNotice?.kind === 'busy'
  const ready = Boolean(details) && fontsReady

  useEffect(() => {
    let cancelled = false
    loadSignatureFonts().then(() => {
      if (!cancelled) setFontsReady(true)
    })
    return () => {
      cancelled = true
    }
  }, [])

  useEffect(() => {
    if (!fontsReady || !canvasRef.current) return
    const previewScale = Math.max(2, Math.ceil(window.devicePixelRatio || 1))
    try {
      setSize(renderSignature(canvasRef.current, previewDetails, { mode, scale: previewScale }))
    } catch {
      // Half-typed details the renderer can't draw yet: keep the last good preview.
    }
  }, [previewDetails, mode, fontsReady])

  // Scale the signature down when the mail card is narrower than its real width.
  useEffect(() => {
    const element = mailBodyRef.current
    if (!element) return
    const measure = () => setAvailableWidth(element.clientWidth)
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(element)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    if (notice?.kind !== 'copied' && notice?.kind !== 'saved') return
    const timer = setTimeout(() => setNotice(null), FLASH_MS)
    return () => clearTimeout(timer)
  }, [notice])

  const copy = async () => {
    if (!details) return
    setNotice({ kind: 'busy', text: 'Copying…', details })
    try {
      await copySignature(details)
      setNotice({ kind: 'copied', text: 'Copied to clipboard', details })
    } catch {
      setNotice({
        kind: 'error',
        text: 'Copy failed. Allow clipboard access, or use Download instead.',
        details,
      })
    }
  }

  const download = async () => {
    if (!details) return
    setNotice({ kind: 'busy', text: 'Generating HTML…', details })
    try {
      downloadBlob(await createSignatureHtmlFile(details), htmlFileName(details))
      setNotice({ kind: 'saved', text: 'HTML saved to downloads', details })
    } catch {
      setNotice({
        kind: 'error',
        text: 'The HTML file could not be generated. Try again or use another browser.',
        details,
      })
    }
  }

  const scaledToFit = Boolean(size && availableWidth !== null && availableWidth < size.width)
  const displayWidth = size ? Math.min(size.width, availableWidth ?? size.width) : undefined

  let previewNote = 'Preparing preview…'
  if (size) {
    const realSize = `${size.width} × ${size.height} px`
    previewNote = scaledToFit
      ? `Scaled to fit · real size ${realSize} · text and links stay clickable`
      : `Real size · ${realSize} · text and links stay clickable`
  }

  const statusText = details ? (currentNotice?.text ?? 'Ready') : ''
  const statusTone = currentNotice?.kind === 'error' ? 'error' : details ? 'ready' : 'idle'

  const copySupported = canCopySignature()
  const copied = currentNotice?.kind === 'copied'
  const fullName = `${previewDetails.firstName} ${previewDetails.surname}`.trim()
  const inboxLabel = mode === 'dark' ? 'Dark inbox' : 'Light inbox'

  return (
    <section className="card preview-card" aria-labelledby="preview-title">
      <div className="card__body preview-card__body">
        <div className="preview-head">
          <h2 id="preview-title">Preview</h2>
          <div className="segmented" role="group" aria-label="Inbox background">
            {INBOXES.map((inbox) => (
              <button
                key={inbox.mode}
                type="button"
                className="segmented__btn"
                aria-pressed={mode === inbox.mode}
                onClick={() => setMode(inbox.mode)}
              >
                {inbox.label}
              </button>
            ))}
          </div>
        </div>

        <div className="stage">
          <div className={`mail mail--${mode}`}>
            <div className="mail__body" ref={mailBodyRef}>
              <p className="mail__greeting">Kind regards,</p>
              <canvas
                ref={canvasRef}
                className="signature-canvas"
                role="img"
                aria-label={`${inboxLabel} preview of the email signature for ${fullName}, ${previewDetails.jobTitle}`}
                style={displayWidth ? { width: `${displayWidth}px` } : undefined}
              />
            </div>
          </div>
        </div>

        <p className="preview-note">{previewNote}</p>
      </div>

      <div className="card__footer preview-card__footer">
        <div className={`status status--${statusTone}`} role="status">
          <span className="status__dot" aria-hidden="true" />
          <span className="status__text">{statusText}</span>
        </div>

        <div className="export-actions">
          <button
            type="button"
            className="btn btn--secondary download-button"
            onClick={download}
            disabled={!ready || busy}
          >
            <DownloadIcon />
            Download HTML
          </button>

          <button
            type="button"
            className="btn btn--primary copy-button"
            onClick={copy}
            disabled={!ready || busy || !copySupported}
            title={copySupported ? undefined : 'Copy is not supported in this browser. Use Download instead.'}
          >
            {copied ? <CheckIcon /> : <CopyIcon />}
            {copied ? 'Copied' : 'Copy signature'}
          </button>
        </div>
      </div>
    </section>
  )
}

function DownloadIcon() {
  return (
    <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
      <path d="m7 10 5 5 5-5" />
      <path d="M12 15V3" />
    </svg>
  )
}

function CopyIcon() {
  return (
    <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect width="14" height="14" x="8" y="8" rx="2" />
      <path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2" />
    </svg>
  )
}

function CheckIcon() {
  return (
    <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M20 6 9 17l-5-5" />
    </svg>
  )
}
