import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { ThemeProvider } from '@mui/material/styles'
import { buildTheme } from './theme'

const STORAGE_KEY = 'shopsphere.color-mode'

const ColorModeContext = createContext({ mode: 'light', toggle: () => {} })

export const useColorMode = () => useContext(ColorModeContext)

const readInitialMode = () => {
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY)
    if (saved === 'light' || saved === 'dark') return saved
    return window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
  } catch {
    return 'light'
  }
}

export function ColorModeProvider({ children }) {
  const [mode, setMode] = useState(readInitialMode)

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, mode)
    } catch {
      /* storage unavailable - ignore */
    }
    document.documentElement.style.colorScheme = mode
  }, [mode])

  const value = useMemo(
    () => ({ mode, toggle: () => setMode((prev) => (prev === 'light' ? 'dark' : 'light')) }),
    [mode],
  )

  const theme = useMemo(() => buildTheme(mode), [mode])

  return (
    <ColorModeContext.Provider value={value}>
      <ThemeProvider theme={theme}>{children}</ThemeProvider>
    </ColorModeContext.Provider>
  )
}
