import { useState } from 'react'

const EMAIL_APPS = {
  gmail: {
    label: 'Gmail',
    steps: [
      'Copy your signature.',
      'In Gmail, open Settings, then See all settings.',
      'Scroll to Signature, paste it in, and save.',
    ],
  },
  outlook: {
    label: 'Outlook',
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
        {APP_IDS.map((id) => (
          <button
            key={id}
            type="button"
            className="tabs__tab"
            aria-pressed={app === id}
            onClick={() => setApp(id)}
          >
            {EMAIL_APPS[id].label}
          </button>
        ))}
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
