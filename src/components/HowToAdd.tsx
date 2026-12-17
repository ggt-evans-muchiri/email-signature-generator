import { useState } from 'react'
import './HowToAdd.css'

// Simple brand marks so each email app is easy to spot. Decorative: the tab text names the app.
function GmailIcon() {
  return (
    <svg className="tabs__icon" viewBox="52 42 88 66" aria-hidden="true" focusable="false">
      <path fill="#4285f4" d="M58 108h14V74L52 59v43c0 3.32 2.69 6 6 6" />
      <path fill="#34a853" d="M120 108h14c3.32 0 6-2.69 6-6V59l-20 15" />
      <path fill="#fbbc04" d="M120 48v26l20-15v-8c0-7.42-8.47-11.65-14.4-7.2" />
      <path fill="#ea4335" d="M72 74V48l24 18 24-18v26L96 92" />
      <path fill="#c5221f" d="M52 51v8l20 15V48l-5.6-4.2c-5.94-4.45-14.4-.22-14.4 7.2" />
    </svg>
  )
}

function OutlookIcon() {
  return (
    <svg className="tabs__icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <rect x="8" y="4" width="14" height="16" rx="2" fill="#28a8ea" />
      <path d="M9 7l6 4.5L21 7" fill="none" stroke="#ffffff" strokeWidth="1.4" strokeLinejoin="round" />
      <rect x="2" y="6" width="12" height="12" rx="2" fill="#0f6cbd" />
      <ellipse cx="8" cy="12" rx="2.6" ry="3.2" fill="none" stroke="#ffffff" strokeWidth="1.8" />
    </svg>
  )
}

const EMAIL_APPS = {
  gmail: {
    label: 'Gmail',
    Icon: GmailIcon,
    steps: [
      'Copy your signature.',
      'In Gmail, open Settings, then See all settings.',
      'Scroll to Signature, paste it in, and save.',
    ],
  },
  outlook: {
    label: 'Outlook',
    Icon: OutlookIcon,
    steps: [
      'Copy your signature.',
      'In Outlook, open Settings, then Account, then Signatures.',
      'Paste it in and save. Paste it here, not into an email, or Outlook changes the font and puts a white box behind the logo.',
    ],
  },
} as const

type EmailApp = keyof typeof EMAIL_APPS

const APP_IDS = Object.keys(EMAIL_APPS) as EmailApp[]

export function HowToAdd() {
  const [app, setApp] = useState<EmailApp>('gmail')

  return (
    <section className="card howto" aria-labelledby="howto-title">
      <div className="howto__head">
        <h2 id="howto-title">Add it to your email</h2>
      </div>
      <div className="tabs" role="group" aria-label="Email app">
        {APP_IDS.map((id) => {
          const { label, Icon } = EMAIL_APPS[id]
          return (
            <button
              key={id}
              type="button"
              className="tabs__tab"
              aria-pressed={app === id}
              onClick={() => setApp(id)}
            >
              <Icon />
              {label}
            </button>
          )
        })}
      </div>
      <ol className="steps">
        {EMAIL_APPS[app].steps.map((step, index) => (
          <li key={step} className="steps__item">
            <span className="steps__number" aria-hidden="true">
              {String(index + 1).padStart(2, '0')}
            </span>
            <span>{step}</span>
          </li>
        ))}
      </ol>
      <p className="howto__note">
        Can&apos;t paste? Download the HTML file, open it in your browser, then copy the signature
        from there. Names, email and website stay as clickable text.
      </p>
    </section>
  )
}
