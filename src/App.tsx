import { useEffect, useLayoutEffect, useState } from 'react'
import { GriffinLogo } from './components/GriffinLogo'
import { SignatureForm } from './components/SignatureForm'
import { StyleSwitcher } from './components/StyleSwitcher'
import {
  DEFAULT_STYLE_ID,
  getStoredStyle,
  storeStyle,
  type AppStyleId,
} from './config/styles'

type Theme = 'dark' | 'light'
type ThemeMode = 'manual' | 'system'

function getSystemTheme(): Theme {
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
}

function getStoredTheme(): Theme | null {
  const stored = localStorage.getItem('ggt-theme')
  return stored === 'light' || stored === 'dark' ? stored : null
}

export default function App() {
  const [theme, setTheme] = useState<Theme>(() => {
    if (typeof window === 'undefined') return 'dark'
    return getStoredTheme() ?? getSystemTheme()
  })
  const [themeMode, setThemeMode] = useState<ThemeMode>(() => {
    if (typeof window === 'undefined') return 'system'
    return getStoredTheme() ? 'manual' : 'system'
  })

  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)')

    const handleSystemThemeChange = () => {
      if (themeMode === 'system') {
        setTheme(getSystemTheme())
      }
    }

    if (typeof mediaQuery.addEventListener === 'function') {
      mediaQuery.addEventListener('change', handleSystemThemeChange)
      return () => mediaQuery.removeEventListener('change', handleSystemThemeChange)
    }

    mediaQuery.addListener(handleSystemThemeChange)
    return () => mediaQuery.removeListener(handleSystemThemeChange)
  }, [themeMode])

  useEffect(() => {
    document.documentElement.dataset.theme = theme

    if (themeMode === 'manual') {
      localStorage.setItem('ggt-theme', theme)
    } else {
      localStorage.removeItem('ggt-theme')
    }
  }, [theme, themeMode])

  // The look (src/skins.css). Corporate until the person picks another one.
  const [style, setStyle] = useState<AppStyleId>(() =>
    typeof window === 'undefined' ? DEFAULT_STYLE_ID : getStoredStyle(),
  )

  // Hovering a look in the switcher shows it without choosing it.
  const [previewStyle, setPreviewStyle] = useState<AppStyleId | null>(null)
  const shownStyle = previewStyle ?? style

  useLayoutEffect(() => {
    document.documentElement.dataset.style = shownStyle
  }, [shownStyle])

  const chooseStyle = (next: AppStyleId) => {
    setStyle(next)
    storeStyle(next)
  }

  const chooseTheme = (next: Theme) => {
    setTheme(next)
    setThemeMode('manual')
  }

  return (
    <div className="app-shell">
      {/* Animated page background, drawn per look in src/skins.css. Hidden in Classic. */}
      <div className="app-bg" aria-hidden="true">
        <i />
        <i />
        <i />
      </div>
      <div className="top-band">
        <div className="container">
          <header className="site-header">
            <div className="site-header__brand">
              <GriffinLogo mode={theme} />
              <svg
                className="site-header__slash"
                aria-hidden="true"
                width="16"
                height="24"
                viewBox="0 0 16 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
              >
                <path d="M11 3 5 21" />
              </svg>
              <span className="site-header__product">Email Signature Generator</span>
            </div>
            <div className="theme-switch" role="group" aria-label="Theme">
              <button
                type="button"
                className="theme-switch__btn"
                onClick={() => chooseTheme('light')}
                aria-pressed={theme === 'light'}
                aria-label="Light theme"
                title="Light theme"
              >
                <SunIcon />
              </button>
              <button
                type="button"
                className="theme-switch__btn"
                onClick={() => chooseTheme('dark')}
                aria-pressed={theme === 'dark'}
                aria-label="Dark theme"
                title="Dark theme"
              >
                <MoonIcon />
              </button>
            </div>
          </header>
          <div className="page-intro">
            <div className="page-intro__text">
              <h1>
                Create your <span className="hl">email signature</span>
              </h1>
              <p>Fill in five fields, copy, and paste it into your email.</p>
            </div>
          </div>
        </div>
      </div>

      <main className="site-main">
        <div className="container stack">
          <SignatureForm />
        </div>
      </main>

      <StyleSwitcher style={style} onChange={chooseStyle} onPreview={setPreviewStyle} />
    </div>
  )
}

function SunIcon() {
  return (
    <svg aria-hidden="true" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2M12 20v2m-7.07-17.07 1.41 1.41m11.32 11.32 1.41 1.41M2 12h2m16 0h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
    </svg>
  )
}

function MoonIcon() {
  return (
    <svg aria-hidden="true" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" />
    </svg>
  )
}
