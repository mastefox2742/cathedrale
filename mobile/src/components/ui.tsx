import { type ReactNode } from 'react'
import { View, Text, Image, TextInput, ActivityIndicator, ScrollView, type TextInputProps, type ViewStyle, type StyleProp } from 'react-native'
import { useNavigation } from '@react-navigation/native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { r, f, ombre, alpha, type Palette } from '../theme/design'
import { useTheme, creerStyles } from '../theme/theme'
import type { DesignIconName } from '../theme/design-icons'
import { Icon, type IconName } from './Icon'
import { DesignIcon } from './DesignIcon'
import { Appui, Apparition } from './mouvement'

/**
 * Éléments communs à tous les écrans. L'accueil est la référence : tuiles
 * d'icônes, cartes à bord fin, bleu nuit et or, en clair comme en sombre.
 */

/** Icône de l'un ou l'autre des deux jeux de l'application. */
export type NomIcone = IconName | DesignIconName

export function Picto({ nom, size = 20, color }: { nom: NomIcone; size?: number; color?: string }) {
  const { d } = useTheme()
  const teinte = color ?? d.titre
  return String(nom).includes(':')
    ? <DesignIcon name={nom as DesignIconName} size={size} color={teinte} />
    : <Icon name={nom as IconName} size={size} color={teinte} />
}

// ── En-tête ──────────────────────────────────────────────────────────────────

const LOGO = require('../../assets/archidiocese/logo.png')

export interface EnteteProps {
  titre: string
  sous?: string
  /** Tuile à gauche du titre ; ignorée si « retour ». */
  icone?: NomIcone
  /** Logo de l'archidiocèse à la place de la tuile. */
  logo?: boolean
  retour?: boolean
  actions?: ReactNode
}

export function Entete({ titre, sous, icone, logo, retour, actions }: EnteteProps) {
  const { d } = useTheme()
  const s = useStyles()
  const navigation = useNavigation()
  const insets = useSafeAreaInsets()
  // Page secondaire : « Retour » écrit en toutes lettres, puis le titre en grand.
  if (retour) {
    return (
      <View style={[s.entete, s.enteteRetour, { paddingTop: insets.top + 10 }]}>
        <View style={s.retourLigne}>
          <Appui onPress={() => navigation.goBack()} enfoncement={0.94} hitSlop={8} style={s.retour} accessibilityLabel="Retour">
            <DesignIcon name="solar:arrow-left-linear" size={20} color={d.titre} />
            <Text style={s.retourTexte}>Retour</Text>
          </Appui>
          {actions}
        </View>
        <Text style={s.titrePage} numberOfLines={2} accessibilityRole="header">{titre}</Text>
        {!!sous && <Text style={s.enteteSous}>{sous}</Text>}
      </View>
    )
  }
  return (
    <View style={[s.entete, { paddingTop: insets.top + 12 }]}>
      {logo ? (
        <Image source={LOGO} style={s.enteteLogo} accessibilityLabel="Logo de l'archidiocèse de Brazzaville" />
      ) : icone ? (
        <View style={[s.enteteTuile, ombre.xs]}>
          <Picto nom={icone} size={20} color={d.accent} />
        </View>
      ) : null}
      <View style={{ flex: 1, minWidth: 0 }}>
        <Text style={s.enteteTitre} numberOfLines={2} accessibilityRole="header">{titre}</Text>
        {!!sous && <Text style={s.enteteSous} numberOfLines={1}>{sous}</Text>}
      </View>
      {actions && <View style={s.actions}>{actions}</View>}
    </View>
  )
}

/** En-tête des écrans secondaires : bouton retour, titre, sous-titre. */
export function BackHeader({ title, subtitle, actions }: { title: string; subtitle?: string; actions?: ReactNode }) {
  return <Entete retour titre={title} sous={subtitle} actions={actions} />
}

/** Bouton rond d'action, dans un en-tête. */
export function BoutonRond({ icone, label, onPress, children }: { icone: NomIcone; label: string; onPress: () => void; children?: ReactNode }) {
  const { d } = useTheme()
  const s = useStyles()
  return (
    <Appui onPress={onPress} enfoncement={0.88} hitSlop={4} style={s.rond} accessibilityLabel={label}>
      <Picto nom={icone} size={22} color={d.titre} />
      {children}
    </Appui>
  )
}

// ── Cartes, tuiles, titres ───────────────────────────────────────────────────

export function Card({ children, style, onPress }: { children: ReactNode; style?: StyleProp<ViewStyle>; onPress?: () => void }) {
  const s = useStyles()
  if (onPress) return <Appui onPress={onPress} style={[s.carte, ombre.xs, style]}>{children}</Appui>
  return <View style={[s.carte, ombre.xs, style]}>{children}</View>
}

const TONS = (d: Palette) => ({
  or: { fond: alpha(d.accent, 0.15), teinte: d.accent },
  bleu: { fond: d.secondary, teinte: d.titre },
  vert: { fond: alpha(d.chart3, 0.13), teinte: d.chart3 },
  rouge: { fond: alpha(d.destructive, 0.12), teinte: d.destructive },
  plein: { fond: d.primary, teinte: d.accent },
})
export type Ton = keyof ReturnType<typeof TONS>

export function TuileIcone({ icone, ton = 'bleu', taille = 42, emoji }: { icone?: NomIcone; ton?: Ton; taille?: number; emoji?: string }) {
  const { d } = useTheme()
  const { fond, teinte } = TONS(d)[ton]
  return (
    <View style={{ width: taille, height: taille, borderRadius: r.lg, backgroundColor: fond, alignItems: 'center', justifyContent: 'center' }}>
      {emoji ? <Text style={{ fontSize: taille * 0.5, color: d.titre }}>{emoji}</Text> : icone ? <Picto nom={icone} size={taille * 0.5} color={teinte} /> : null}
    </View>
  )
}

export function TitreSection({ titre, sous, icone, action, onAction, style }: { titre: string; sous?: string; icone?: NomIcone; action?: string; onAction?: () => void; style?: StyleProp<ViewStyle> }) {
  const { d } = useTheme()
  const s = useStyles()
  return (
    <View style={[s.section, style]}>
      {icone && <Picto nom={icone} size={18} color={d.accent} />}
      <View style={{ flex: 1, minWidth: 0 }}>
        <Text style={s.sectionTitre} accessibilityRole="header">{titre}</Text>
        {!!sous && <Text style={s.sectionSous}>{sous}</Text>}
      </View>
      {action && (
        <Appui onPress={onAction} hitSlop={10} style={s.sectionAction}>
          <Text style={s.sectionActionTexte}>{action}</Text>
          <DesignIcon name="solar:alt-arrow-right-linear" size={14} color={d.or} />
        </Appui>
      )}
    </View>
  )
}

/** Porte d'entrée : la carte carrée de l'accueil, à poser dans une « GrillePortes ». */
export function Porte({ icone, ton, titre, sous, onPress, rang = 0 }: { icone: NomIcone; ton: Ton; titre: string; sous: string; onPress?: () => void; rang?: number }) {
  const { d } = useTheme()
  const s = useStyles()
  const contenu = (
    <>
      <TuileIcone icone={icone} ton={ton} taille={52} />
      <View style={{ marginTop: 14 }}>
        <Text style={s.porteTitre}>{titre}</Text>
        <Text style={s.porteSous}>{sous}</Text>
      </View>
    </>
  )
  return (
    <Apparition rang={rang} style={s.porteCase}>
      {onPress
        ? <Appui onPress={onPress} style={({ pressed }) => [s.porte, ombre.xs, pressed && { borderColor: d.accent }]}>{contenu}</Appui>
        : <View style={[s.porte, ombre.xs]}>{contenu}</View>}
    </Apparition>
  )
}

export function GrillePortes({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  return <View style={[{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }, style]}>{children}</View>
}

/** Ligne cliquable : tuile, titre, sous-titre, chevron. */
export function LigneLien({ icone, ton, emoji, titre, sous, onPress, style }: { icone?: NomIcone; ton?: Ton; emoji?: string; titre: string; sous?: string; onPress: () => void; style?: StyleProp<ViewStyle> }) {
  const { d } = useTheme()
  const s = useStyles()
  return (
    <Card onPress={onPress} style={[{ flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14 }, style]}>
      <TuileIcone icone={icone} ton={ton} emoji={emoji} />
      <View style={{ flex: 1, minWidth: 0 }}>
        <Text style={s.ligneTitre}>{titre}</Text>
        {!!sous && <Text style={s.ligneSous}>{sous}</Text>}
      </View>
      <DesignIcon name="solar:alt-arrow-right-linear" size={18} color={d.mutedForeground} />
    </Card>
  )
}

export function Badge({ label, color, background }: { label: string; color: string; background: string }) {
  const s = useStyles()
  return (
    <View style={[s.badge, { backgroundColor: background }]}>
      <Text style={[s.badgeTexte, { color }]}>{label}</Text>
    </View>
  )
}

/** Rien à afficher : une icône, une phrase, et au besoin une action. */
export function EtatVide({ icone = 'solar:calendar-date-bold', texte, children }: { icone?: NomIcone; texte: string; children?: ReactNode }) {
  const s = useStyles()
  return (
    <View style={s.vide}>
      <TuileIcone icone={icone} ton="or" taille={52} />
      <Text style={s.videTexte}>{texte}</Text>
      {children}
    </View>
  )
}

/** Confirmation après l'envoi d'un formulaire. */
export function Confirmation({ titre, texte, children }: { titre: string; texte: string; children?: ReactNode }) {
  const s = useStyles()
  return (
    <Apparition style={{ paddingHorizontal: 16, paddingTop: 28 }}>
      <Card style={{ alignItems: 'center', padding: 24, borderRadius: r['2xl'] }}>
        <TuileIcone icone="solar:check-circle-bold" ton="vert" taille={60} />
        <Text style={[s.sectionTitre, { fontSize: 20, lineHeight: 26, marginTop: 16, textAlign: 'center' }]}>{titre}</Text>
        <Text style={[s.videTexte, { marginTop: 6 }]}>{texte}</Text>
        {children}
      </Card>
    </Apparition>
  )
}

/** Verset ou citation, sur fond bleu nuit. */
export function Citation({ texte, source }: { texte: string; source?: string }) {
  const s = useStyles()
  return (
    <View style={s.citation}>
      <View style={s.citationFilet} />
      <Text style={s.citationTexte}>{texte}</Text>
      {!!source && <Text style={s.citationSource}>{source}</Text>}
    </View>
  )
}

// ── Filtres ──────────────────────────────────────────────────────────────────

export function Chip({ label, active, onPress, icon }: { label: string; active?: boolean; onPress?: () => void; icon?: NomIcone }) {
  const { d } = useTheme()
  const s = useStyles()
  const texte = active ? d.white : d.titre
  return (
    <Appui
      onPress={onPress} enfoncement={0.94} accessibilityState={{ selected: !!active }}
      style={[s.puce, active && { backgroundColor: d.primary, borderColor: d.primary }]}
    >
      {icon && <Picto nom={icon} size={14} color={texte} />}
      <Text style={[s.puceTexte, { color: texte, fontFamily: active ? f.bold : f.medium }]}>{label}</Text>
    </Appui>
  )
}

/** Rangée de filtres qui défile d'un bord à l'autre de l'écran. */
export function BandePuces({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} style={[{ flexGrow: 0 }, style]} contentContainerStyle={{ gap: 8, paddingHorizontal: 16, paddingVertical: 12, alignItems: 'center' }}>
      {children}
    </ScrollView>
  )
}

// ── Boutons ──────────────────────────────────────────────────────────────────

const BOUTONS = (d: Palette) => ({
  plein: { fond: d.primary, bord: d.primary, texte: d.white, picto: d.accent },
  clair: { fond: d.card, bord: d.border, texte: d.titre, picto: d.accent },
  or: { fond: d.accent, bord: d.accent, texte: d.navy, picto: d.navy },
  danger: { fond: d.card, bord: alpha(d.destructive, 0.5), texte: d.destructive, picto: d.destructive },
})

export function PrimaryButton({ label, onPress, icon, disabled, chargement, variante = 'plein', petit, style }: {
  label: string; onPress?: () => void; icon?: NomIcone; disabled?: boolean; chargement?: boolean
  variante?: keyof ReturnType<typeof BOUTONS>; petit?: boolean; style?: StyleProp<ViewStyle>
}) {
  const s = useStyles()
  const { d } = useTheme()
  const b = BOUTONS(d)[variante]
  return (
    <Appui
      onPress={onPress} disabled={disabled || chargement} accessibilityState={{ disabled: !!disabled, busy: !!chargement }}
      style={[s.bouton, petit && s.boutonPetit, ombre.xs, { backgroundColor: b.fond, borderColor: b.bord, opacity: disabled ? 0.45 : 1 }, style]}
    >
      {chargement ? <ActivityIndicator color={b.texte} /> : (
        <>
          {icon && <Picto nom={icon} size={petit ? 15 : 17} color={b.picto} />}
          <Text style={[s.boutonTexte, petit && { fontSize: 16 }, { color: b.texte }]}>{label}</Text>
        </>
      )}
    </Appui>
  )
}

// ── Saisie ───────────────────────────────────────────────────────────────────

export function ChampRecherche(props: TextInputProps) {
  const { d } = useTheme()
  const s = useStyles()
  return (
    <View style={[s.recherche, ombre.xs]}>
      <DesignIcon name="solar:magnifer-linear" size={18} color={d.mutedForeground} />
      <TextInput placeholderTextColor={d.mutedForeground} returnKeyType="search" {...props} style={s.rechercheSaisie} />
    </View>
  )
}

/** Champ de formulaire avec son libellé ; « multiline » donne une zone de texte. */
export function Champ({ label, aide, icone, apres, style, ...props }: TextInputProps & { label?: string; aide?: string; icone?: NomIcone; apres?: ReactNode }) {
  const { d } = useTheme()
  const s = useStyles()
  return (
    <View>
      {!!label && <Text style={s.label}>{label}</Text>}
      <View style={[s.champ, props.multiline && { alignItems: 'flex-start' }]}>
        {icone && <Picto nom={icone} size={17} color={d.mutedForeground} />}
        <TextInput accessibilityLabel={label} placeholderTextColor={d.mutedForeground} {...props} style={[s.saisie, props.multiline && s.zone, style]} />
        {apres}
      </View>
      {!!aide && <Text style={s.aide}>{aide}</Text>}
    </View>
  )
}

const useStyles = creerStyles(d => ({
  entete: {
    flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 16, paddingBottom: 12, zIndex: 2,
    backgroundColor: d.card, borderBottomWidth: 1, borderBottomColor: alpha(d.border, 0.7),
  },
  enteteRetour: { flexDirection: 'column', alignItems: 'stretch', gap: 0 },
  retourLigne: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12, marginBottom: 10 },
  retour: { flexDirection: 'row', alignItems: 'center', gap: 6, minHeight: 44, paddingLeft: 12, paddingRight: 18, borderRadius: r.full, backgroundColor: d.secondary },
  retourTexte: { fontFamily: f.bold, fontSize: 16, color: d.titre },
  titrePage: { fontFamily: f.bold, fontSize: 24, lineHeight: 30, color: d.titre },
  enteteTuile: { width: 40, height: 40, borderRadius: r.lg, backgroundColor: d.primary, alignItems: 'center', justifyContent: 'center' },
  enteteLogo: { width: 46, height: 46, borderRadius: r.lg, backgroundColor: d.white, borderWidth: 1, borderColor: alpha(d.border, 0.8) },
  enteteTitre: { fontFamily: f.bold, fontSize: 18, lineHeight: 23, color: d.titre },
  enteteSous: { fontFamily: f.regular, fontSize: 14, lineHeight: 18, color: d.mutedForeground },
  actions: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  rond: { width: 46, height: 46, borderRadius: r.full, backgroundColor: d.secondary, alignItems: 'center', justifyContent: 'center' },

  carte: { backgroundColor: d.card, borderWidth: 1, borderColor: alpha(d.border, 0.8), borderRadius: r.xl, padding: 16 },
  section: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  sectionTitre: { fontFamily: f.bold, fontSize: 18, lineHeight: 23, color: d.titre },
  sectionSous: { fontFamily: f.regular, fontSize: 14, lineHeight: 19, color: d.mutedForeground },
  sectionAction: { flexDirection: 'row', alignItems: 'center', gap: 2 },
  sectionActionTexte: { fontFamily: f.semibold, fontSize: 15, color: d.or },
  ligneTitre: { fontFamily: f.bold, fontSize: 17, lineHeight: 22, color: d.titre },
  ligneSous: { fontFamily: f.regular, fontSize: 14, lineHeight: 19, color: d.mutedForeground, marginTop: 1 },
  porteCase: { width: '48.5%', flexGrow: 1, flexBasis: '45%' },
  porte: { flex: 1, minHeight: 152, justifyContent: 'space-between', backgroundColor: d.card, borderWidth: 1, borderColor: alpha(d.border, 0.8), borderRadius: r.xl, padding: 14 },
  porteTitre: { fontFamily: f.bold, fontSize: 17, lineHeight: 22, color: d.titre },
  porteSous: { fontFamily: f.regular, fontSize: 14, lineHeight: 19, color: d.mutedForeground, marginTop: 2 },
  badge: { paddingHorizontal: 9, paddingVertical: 3, borderRadius: r.full },
  badgeTexte: { fontFamily: f.semibold, fontSize: 13 },

  vide: { alignItems: 'center', gap: 12, paddingVertical: 32, paddingHorizontal: 16 },
  videTexte: { fontFamily: f.regular, fontSize: 15, lineHeight: 22, color: d.mutedForeground, textAlign: 'center', maxWidth: 280 },
  citation: { backgroundColor: d.primary, borderRadius: r['2xl'], padding: 20 },
  citationFilet: { width: 28, height: 3, borderRadius: 2, backgroundColor: d.accent, marginBottom: 12 },
  citationTexte: { fontFamily: f.semibold, fontSize: 18, lineHeight: 27, color: d.white },
  citationSource: { fontFamily: f.regular, fontSize: 14, lineHeight: 19, color: alpha(d.white, 0.75), marginTop: 10 },

  puce: { flexDirection: 'row', alignItems: 'center', gap: 5, paddingHorizontal: 16, height: 44, borderRadius: r.full, backgroundColor: d.card, borderWidth: 1, borderColor: d.border },
  puceTexte: { fontSize: 15 },

  bouton: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, borderWidth: 1, borderRadius: r.xl, minHeight: 54, paddingHorizontal: 18, paddingVertical: 10 },
  boutonPetit: { minHeight: 46, paddingHorizontal: 16, paddingVertical: 8, borderRadius: r.lg },
  boutonTexte: { fontFamily: f.bold, fontSize: 17, textAlign: 'center', flexShrink: 1 },

  recherche: { flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: d.card, borderWidth: 1, borderColor: d.border, borderRadius: r.xl, paddingHorizontal: 14, height: 48 },
  rechercheSaisie: { flex: 1, minWidth: 0, fontFamily: f.regular, fontSize: 16, color: d.foreground, paddingVertical: 0 },
  label: { fontFamily: f.semibold, fontSize: 15, color: d.titre, marginBottom: 7 },
  champ: { flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: d.card, borderWidth: 1, borderColor: d.border, borderRadius: r.lg, paddingHorizontal: 14, minHeight: 50 },
  saisie: { flex: 1, minWidth: 0, fontFamily: f.regular, fontSize: 16, color: d.foreground, paddingVertical: 12 },
  zone: { minHeight: 116, lineHeight: 22, textAlignVertical: 'top' },
  aide: { fontFamily: f.regular, fontSize: 14, lineHeight: 19, color: d.mutedForeground, marginTop: 6 },
}))
