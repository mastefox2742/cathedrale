/**
 * Jetons de l'application : deux palettes (claire et sombre) et les mesures
 * communes. Un composant lit la palette active avec « useTheme » et déclare
 * ses styles avec « creerStyles » (voir theme.tsx) ; jamais de couleur en dur.
 */

/** Couleurs identiques dans les deux modes : ce qui est posé sur une photo, sur l'or ou sur le bleu nuit. */
const fixes = {
  white: '#FFFFFF',
  /** Texte et icônes sur fond doré, dégradés sur les photos. */
  navy: '#0B2942',
  /** Voile bleu des photos d'en-tête. */
  nuit: '#123B5D',
  /** Bas des photos plein écran (Archidiocèse TV). */
  ink: '#071724',
  /** Fond des badges « en direct » (texte blanc dessus). */
  direct: '#B54747',
  /** Fond vert d'une étape terminée ou d'une case cochée (blanc dessus). */
  valide: '#2E7D5B',
}

const clair = {
  ...fixes,
  background: '#FAF8F2',
  /** Cartes, en-têtes, champs, barre d'onglets. */
  card: '#FFFFFF',
  /** Encarts et ronds légèrement teintés. */
  secondary: '#EEF5F8',
  muted: '#E7E9EC',
  border: '#D9E0E5',
  /** Aplat bleu : boutons, puces actives, encarts (texte blanc dessus). */
  primary: '#123B5D',
  /** Titres et icônes posés sur une surface. */
  titre: '#123B5D',
  foreground: '#1F2933',
  mutedForeground: '#5E6878',
  /** Or vif : icônes, filets, aplats. */
  accent: '#C89B3C',
  /** Or lisible en texte sur une surface. */
  or: '#8A6719',
  chart3: '#2E7D5B',
  destructive: '#AD4040',
}

export type Palette = typeof clair
export type Mode = 'clair' | 'sombre'

const sombre: Palette = {
  ...fixes,
  background: '#0A1824',
  card: '#112637',
  secondary: '#1A3449',
  muted: '#21394D',
  border: '#2A4459',
  primary: '#1A476A',
  titre: '#F2F6F9',
  foreground: '#DAE3EA',
  mutedForeground: '#9FB1C0',
  accent: '#D8AC50',
  or: '#E5C072',
  chart3: '#63C79C',
  destructive: '#F09A94',
}

export const palettes: Record<Mode, Palette> = { clair, sombre }

/** Couleur avec opacité (équivalent des classes Tailwind « bg-accent/15 »). */
export function alpha(hex: string, a: number): string {
  const n = parseInt(hex.slice(1), 16)
  return `rgba(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}, ${a})`
}

/** Tailwind : rounded-lg = 12, rounded-xl = 16, rounded-2xl = 20 (radius 0.75rem). */
export const r = { md: 10, lg: 12, xl: 16, '2xl': 20, full: 999 } as const

/** Une seule famille dans toute l'application. */
export const f = {
  regular: 'Inter_400Regular',
  medium: 'Inter_500Medium',
  semibold: 'Inter_600SemiBold',
  bold: 'Inter_700Bold',
  extrabold: 'Inter_800ExtraBold',
} as const

/** Ombre « shadow-xs » / « shadow-sm » de Tailwind. */
export const ombre = {
  xs: { shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 2, shadowOffset: { width: 0, height: 1 }, elevation: 1 },
  sm: { shadowColor: '#000', shadowOpacity: 0.1, shadowRadius: 3, shadowOffset: { width: 0, height: 1 }, elevation: 2 },
} as const

/** Équivalent de « absolute inset-0 ». */
export const plein = { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 } as const

/** Styles de texte communs : tout écran part de ceux-ci. */
export const textes = (d: Palette) => ({
  grand: { fontFamily: f.bold, fontSize: 21, lineHeight: 28, color: d.titre },
  titre: { fontFamily: f.bold, fontSize: 16, lineHeight: 22, color: d.titre },
  corps: { fontFamily: f.regular, fontSize: 16, lineHeight: 24, color: d.foreground },
  fort: { fontFamily: f.semibold, fontSize: 16, lineHeight: 23, color: d.titre },
  sous: { fontFamily: f.regular, fontSize: 15, lineHeight: 21, color: d.mutedForeground },
  petit: { fontFamily: f.regular, fontSize: 14, lineHeight: 19, color: d.mutedForeground },
  or: { fontFamily: f.semibold, fontSize: 14, lineHeight: 19, color: d.or },
  sur: { fontFamily: f.bold, fontSize: 13, lineHeight: 17, letterSpacing: 0.5, color: d.or },
  lien: { fontFamily: f.bold, fontSize: 15, lineHeight: 21, color: d.titre },
})
export type Textes = ReturnType<typeof textes>
