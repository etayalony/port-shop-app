import Button from '../design/Button.jsx'

// Renders only: the theme state and its persistence live in App and src/theme.js.
export default function ThemeToggle({ theme, onToggle }) {
  const dark = theme === 'dark'
  return (
    <Button size="small" aria-pressed={dark} onClick={onToggle}>
      Dark mode <span className="counter">{dark ? 'On' : 'Off'}</span>
    </Button>
  )
}
