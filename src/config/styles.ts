// The looks a person can switch between. Each one is CSS only (src/skins.css), keyed on
// data-style on <html>. The choice is remembered in localStorage. "preview" holds the
// colours for the small drawing of the look in the style switcher.
export const APP_STYLES = [
  {
    id: 'corporate',
    label: 'Corporate',
    tagline: 'Clean and confident',
    preview: { band: '#f4f5f0', page: '#f4f5f0', card: '#ffffff', accent: '#46700a', line: '#d9dcd0' },
  },
  {
    id: 'sticker',
    label: 'Sticker',
    tagline: 'Outlined and playful',
    preview: { band: '#fbf6e9', page: '#fbf6e9', card: '#ffffff', accent: '#ffd84d', line: '#15170f' },
  },
  {
    id: 'soft',
    label: 'Soft',
    tagline: 'Round and gentle',
    preview: { band: '#f2f7e4', page: '#f2f7e4', card: '#ffffff', accent: '#9fcf3a', line: '#d5dfbc' },
  },
  {
    id: 'lime',
    label: 'Lime',
    tagline: 'Loud and flat',
    preview: { band: '#ffffff', page: '#ffffff', card: '#ffffff', accent: '#10140c', line: '#10140c' },
  },
  {
    id: 'classic',
    label: 'Classic',
    tagline: 'Plain and neutral',
    preview: { band: '#0a0a0a', page: '#0a0a0a', card: '#1f1f1f', accent: '#fafafa', line: '#3a3a3a' },
  },
] as const

export type AppStyleId = (typeof APP_STYLES)[number]['id']

export const DEFAULT_STYLE_ID = 'corporate' satisfies AppStyleId

export const STYLE_STORAGE_KEY = 'ggt-style'

function isAppStyleId(value: unknown): value is AppStyleId {
  return APP_STYLES.some((style) => style.id === value)
}

export function getStoredStyle(): AppStyleId {
  try {
    const stored = localStorage.getItem(STYLE_STORAGE_KEY)
    return isAppStyleId(stored) ? stored : DEFAULT_STYLE_ID
  } catch {
    return DEFAULT_STYLE_ID
  }
}

export function storeStyle(style: AppStyleId) {
  try {
    localStorage.setItem(STYLE_STORAGE_KEY, style)
  } catch {
    // Storage is blocked (private mode): the choice lasts for this visit only.
  }
}
