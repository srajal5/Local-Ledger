import React, { createContext, useContext, useEffect, useState } from 'react'

const ThemeContext = createContext()
const preference = '(prefers-color-scheme: dark)'
export const useTheme = () => useContext(ThemeContext)

export function ThemeProvider({ children }) {
  const [mode, setMode] = useState(() => {
    const saved = localStorage.getItem('theme')
    return ['light', 'dark', 'system'].includes(saved) ? saved : 'system'
  })
  const [systemDark, setSystemDark] = useState(() => window.matchMedia(preference).matches)
  const theme = mode === 'system' ? (systemDark ? 'dark' : 'light') : mode

  useEffect(() => {
    const media = window.matchMedia(preference)
    const update = () => setSystemDark(media.matches)
    media.addEventListener('change', update)
    return () => media.removeEventListener('change', update)
  }, [])

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark')
    localStorage.setItem('theme', mode)
  }, [theme, mode])

  return <ThemeContext.Provider value={{ theme, mode, setMode, toggleTheme: () => setMode(theme === 'dark' ? 'light' : 'dark') }}>
    {children}
  </ThemeContext.Provider>
}
