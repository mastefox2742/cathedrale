import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { Appearance, Platform, StyleSheet, useColorScheme } from 'react-native'
import AsyncStorage from '@react-native-async-storage/async-storage'
import * as SystemUI from 'expo-system-ui'
import { palettes, textes, type Mode, type Palette, type Textes } from './design'

/** Choix de la personne : suivre le téléphone, ou forcer un mode. */
export type Apparence = 'systeme' | Mode

const CLE = 'apparence'

const THEMES = {
  clair: { mode: 'clair' as Mode, d: palettes.clair, t: textes(palettes.clair) },
  sombre: { mode: 'sombre' as Mode, d: palettes.sombre, t: textes(palettes.sombre) },
}

interface Theme { mode: Mode; d: Palette; t: Textes; apparence: Apparence; choisirApparence: (a: Apparence) => void }

const ThemeContext = createContext<Theme>({ ...THEMES.clair, apparence: 'systeme', choisirApparence: () => {} })

/** Clavier, alertes et sélecteurs du téléphone suivent le même mode que l'application. */
function appliquerAuTelephone(a: Apparence) {
  if (Platform.OS !== 'web') Appearance.setColorScheme(a === 'systeme' ? 'unspecified' : a === 'sombre' ? 'dark' : 'light')
}

/** N'affiche rien avant d'avoir relu le choix mémorisé, pour ne jamais montrer le mauvais mode. */
export function ThemeProvider({ children }: { children: ReactNode }) {
  const telephone = useColorScheme()
  const [apparence, setApparence] = useState<Apparence | null>(null)

  useEffect(() => {
    AsyncStorage.getItem(CLE).catch(() => null).then(v => {
      const lu: Apparence = v === 'clair' || v === 'sombre' ? v : 'systeme'
      if (lu !== 'systeme') appliquerAuTelephone(lu)
      setApparence(lu)
    })
  }, [])

  const choisirApparence = useCallback((a: Apparence) => {
    appliquerAuTelephone(a)
    setApparence(a)
    AsyncStorage.setItem(CLE, a).catch(() => { /* reste valable jusqu'à la fermeture */ })
  }, [])

  const mode: Mode = apparence === 'clair' || apparence === 'sombre' ? apparence : telephone === 'dark' ? 'sombre' : 'clair'

  useEffect(() => {
    if (apparence) SystemUI.setBackgroundColorAsync(palettes[mode].background).catch(() => {})
  }, [apparence, mode])

  const valeur = useMemo(() => apparence && { ...THEMES[mode], apparence, choisirApparence }, [mode, apparence, choisirApparence])
  if (!valeur) return null
  return <ThemeContext.Provider value={valeur}>{children}</ThemeContext.Provider>
}

export function useTheme() {
  return useContext(ThemeContext)
}

/**
 * Remplace StyleSheet.create : une feuille par mode, préparée à la première
 * utilisation. Renvoie le hook à appeler dans le composant.
 */
export function creerStyles<T extends StyleSheet.NamedStyles<T>>(fn: (d: Palette, t: Textes) => T & StyleSheet.NamedStyles<any>): () => T {
  const feuilles: Partial<Record<Mode, T>> = {}
  return function useStyles() {
    const { mode } = useContext(ThemeContext)
    return (feuilles[mode] ??= StyleSheet.create(fn(THEMES[mode].d, THEMES[mode].t)) as T)
  }
}
