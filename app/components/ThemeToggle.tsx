'use client'

import { useState } from 'react'

export default function ThemeToggle() {
  const [theme, setTheme] = useState(
    typeof document !== 'undefined' ? document.documentElement.dataset.theme || 'system' : 'system',
  )

  function toggle() {
    const next = theme === 'dark' ? 'light' : 'dark'
    setTheme(next)
    document.documentElement.dataset.theme = next
  }

  return (
    <button type="button" className="btn btn-sm" onClick={toggle}>
      {theme === 'dark' ? '☀' : '🌙'}
    </button>
  )
}
