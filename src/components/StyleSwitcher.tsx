import { useEffect, useRef, useState } from 'react'
import type { CSSProperties } from 'react'
import { APP_STYLES, type AppStyleId } from '../config/styles'

type StyleSwitcherProps = {
  /** The chosen look. */
  style: AppStyleId
  /** A look was clicked: choose it and remember it. */
  onChange: (style: AppStyleId) => void
  /** A look is being hovered or focused: show it without choosing it. Null ends the preview. */
  onPreview: (style: AppStyleId | null) => void
}

// Long enough to cross the gap between the tab and the panel without the panel closing.
const HOVER_CLOSE_MS = 250

// A slim tab on the right edge of the screen. Hovering it (or clicking it, for touch and
// keyboard) opens a panel with one tile per look. Hovering a tile previews that look on the
// page; only a click chooses it. Leaving the panel puts the chosen look back.
export function StyleSwitcher({ style, onChange, onPreview }: StyleSwitcherProps) {
  // Open while hovered, or until closed when pinned open with a click.
  const [hovered, setHovered] = useState(false)
  const [pinned, setPinned] = useState(false)
  const open = hovered || pinned
  const rootRef = useRef<HTMLDivElement>(null)
  const toggleRef = useRef<HTMLButtonElement>(null)
  const closeTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)

  const close = () => {
    clearTimeout(closeTimer.current)
    setHovered(false)
    setPinned(false)
    onPreview(null)
  }

  const hoverIn = () => {
    clearTimeout(closeTimer.current)
    setHovered(true)
  }

  const hoverOut = () => {
    clearTimeout(closeTimer.current)
    closeTimer.current = setTimeout(() => {
      setHovered(false)
      if (!pinned) onPreview(null)
    }, HOVER_CLOSE_MS)
  }

  useEffect(() => () => clearTimeout(closeTimer.current), [])

  useEffect(() => {
    if (!open) return

    const closeOnOutsidePress = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) close()
    }
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return
      close()
      toggleRef.current?.focus()
    }

    document.addEventListener('pointerdown', closeOnOutsidePress)
    document.addEventListener('keydown', closeOnEscape)
    return () => {
      document.removeEventListener('pointerdown', closeOnOutsidePress)
      document.removeEventListener('keydown', closeOnEscape)
    }
    // close only uses setters and refs, so the listeners never go stale.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open])

  return (
    <div
      className={`style-dock${open ? ' is-open' : ''}`}
      ref={rootRef}
      onMouseEnter={hoverIn}
      onMouseLeave={hoverOut}
    >
      <button
        ref={toggleRef}
        type="button"
        className="style-dock__tab"
        aria-label="Change style"
        aria-expanded={open}
        aria-controls="style-dock-panel"
        onClick={() => (pinned ? close() : setPinned(true))}
      >
        <PaletteIcon />
      </button>

      {open && (
        <div className="style-dock__panel" id="style-dock-panel">
          <p className="style-dock__title">Hover to try, click to keep</p>
          <div
            className="style-dock__list"
            role="group"
            aria-label="Style"
            onMouseLeave={() => onPreview(null)}
          >
            {APP_STYLES.map((item) => (
              <button
                key={item.id}
                type="button"
                className="style-tile"
                aria-pressed={style === item.id}
                onClick={() => onChange(item.id)}
                onMouseEnter={() => onPreview(item.id)}
                onFocus={() => onPreview(item.id)}
                onBlur={() => onPreview(null)}
              >
                <span
                  className="style-tile__thumb"
                  aria-hidden="true"
                  style={
                    {
                      '--t-band': item.preview.band,
                      '--t-page': item.preview.page,
                      '--t-card': item.preview.card,
                      '--t-accent': item.preview.accent,
                      '--t-line': item.preview.line,
                    } as CSSProperties
                  }
                >
                  <span className="style-tile__headline" />
                  <span className="style-tile__card" />
                  <span className="style-tile__card" />
                </span>
                <span className="style-tile__text">
                  <span className="style-tile__name">{item.label}</span>
                  <span className="style-tile__tagline">{item.tagline}</span>
                </span>
                <CheckIcon />
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

function PaletteIcon() {
  return (
    <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 22a10 10 0 1 1 10-10c0 2.5-2 3.5-4 3.5h-2.2a1.8 1.8 0 0 0-1.3 3c.9 1 .3 3.5-2.5 3.5Z" />
      <circle cx="7.5" cy="11.5" r="1" fill="currentColor" />
      <circle cx="10.5" cy="7.5" r="1" fill="currentColor" />
      <circle cx="15.5" cy="7.5" r="1" fill="currentColor" />
    </svg>
  )
}

function CheckIcon() {
  return (
    <svg className="style-tile__check" aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
      <path d="M20 6 9 17l-5-5" />
    </svg>
  )
}
