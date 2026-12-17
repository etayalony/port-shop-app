// Theme preference: 'light' or 'dark'. Stored in localStorage; with nothing valid stored the
// device setting (prefers-color-scheme) decides. The same logic runs inline in index.html before
// first paint, so keep the key and the rules in sync with it.
export const THEME_KEY = 'port-shop-theme'
export const THEMES = ['light', 'dark']

export const parseTheme = (value) => (THEMES.includes(value) ? value : null)

export function readStoredTheme(storage) {
  try {
    return parseTheme(storage.getItem(THEME_KEY))
  } catch {
    return null
  }
}

export function systemTheme(matchMedia) {
  try {
    return matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
  } catch {
    return 'light'
  }
}

export function resolveTheme(storage, matchMedia) {
  return readStoredTheme(storage) ?? systemTheme(matchMedia)
}

export const otherTheme = (theme) => (theme === 'dark' ? 'light' : 'dark')

// Returns whether the choice was stored. A failure is fine: the theme still applies for the session.
export function saveTheme(storage, theme) {
  try {
    storage.setItem(THEME_KEY, theme)
    return true
  } catch {
    return false
  }
}

export function applyTheme(root, theme) {
  root.setAttribute('data-theme', theme)
  root.style.colorScheme = theme
}
