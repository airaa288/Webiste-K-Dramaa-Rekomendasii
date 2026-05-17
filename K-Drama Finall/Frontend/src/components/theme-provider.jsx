'use client'

import { ThemeProvider as NextThemesProvider } from 'next-themes'

export function ThemeProvider({ children }) {
    return (
        <NextThemesProvider
            attribute="class"
            defaultTheme="light"
            enableSystem={false}
            storageKey="kdrama-theme"
        >
            {children}
        </NextThemesProvider>
    )
}

export { useTheme } from 'next-themes'
