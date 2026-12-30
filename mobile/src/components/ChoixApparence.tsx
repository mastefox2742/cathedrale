import { View, Text } from 'react-native'
import { alpha, f, ombre, palettes, r, type Palette } from '../theme/design'
import { creerStyles, useTheme, type Apparence } from '../theme/theme'
import { DesignIcon } from './DesignIcon'
import { Appui } from './mouvement'

const CHOIX: { cle: Apparence; label: string }[] = [
  { cle: 'clair', label: 'Clair' },
  { cle: 'sombre', label: 'Sombre' },
  { cle: 'systeme', label: 'Auto' },
]

/** Un écran de l'application en miniature, dans la palette donnée. */
function Miniature({ p }: { p: Palette }) {
  const ligne = (width: number, backgroundColor: string) => <View style={{ width, height: 4, borderRadius: 2, backgroundColor }} />
  return (
    <View style={{ width: 200, height: 76, backgroundColor: p.background }}>
      <View style={{ height: 18, backgroundColor: p.card, borderBottomWidth: 1, borderBottomColor: p.border, flexDirection: 'row', alignItems: 'center', gap: 5, paddingLeft: 8 }}>
        <View style={{ width: 8, height: 8, borderRadius: 3, backgroundColor: p.accent }} />
        {ligne(26, p.titre)}
      </View>
      <View style={{ margin: 8, marginBottom: 0, width: 200, height: 20, borderRadius: 5, backgroundColor: p.primary, justifyContent: 'center', paddingLeft: 7 }}>{ligne(30, p.accent)}</View>
      <View style={{ margin: 8, marginTop: 5, gap: 4 }}>{ligne(44, p.mutedForeground)}{ligne(28, p.border)}</View>
    </View>
  )
}

/** Clair, sombre, ou comme le téléphone. */
export function ChoixApparence() {
  const { d, apparence, choisirApparence } = useTheme()
  const s = useStyles()
  return (
    <View style={{ flexDirection: 'row', gap: 10 }} accessibilityRole="radiogroup">
      {CHOIX.map(({ cle, label }) => {
        const choisi = apparence === cle
        return (
          <Appui key={cle} onPress={() => choisirApparence(cle)} accessibilityRole="radio" accessibilityState={{ checked: choisi }} accessibilityLabel={cle === 'systeme' ? 'Automatique, comme le téléphone' : label} style={[s.choix, ombre.xs, choisi && { borderColor: d.accent }]}>
            <View style={s.apercu}>
              {cle === 'systeme' ? (
                <>
                  <Miniature p={palettes.clair} />
                  <View style={s.moitie}><Miniature p={palettes.sombre} /></View>
                </>
              ) : <Miniature p={palettes[cle]} />}
            </View>
            <View style={s.legende}>
              {choisi && <DesignIcon name="solar:check-circle-bold" size={15} color={d.accent} />}
              <Text style={[s.label, choisi && { fontFamily: f.bold }]} numberOfLines={1} adjustsFontSizeToFit>{label}</Text>
            </View>
          </Appui>
        )
      })}
    </View>
  )
}

const useStyles = creerStyles(d => ({
  choix: { flex: 1, backgroundColor: d.card, borderWidth: 2, borderColor: alpha(d.border, 0.8), borderRadius: r.xl, padding: 5 },
  apercu: { height: 76, borderRadius: r.md, overflow: 'hidden' },
  moitie: { position: 'absolute', top: 0, bottom: 0, left: '50%', right: 0, overflow: 'hidden' },
  legende: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 4, minHeight: 32 },
  label: { fontFamily: f.medium, fontSize: 14, color: d.titre, flexShrink: 1 },
}))
