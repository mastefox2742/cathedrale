import { useEffect, useState } from 'react'
import { Animated, View, Text } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import type { BottomTabBarProps } from '@react-navigation/bottom-tabs'
import { DesignIcon } from './DesignIcon'
import { Appui, useMouvementReduit } from './mouvement'
import type { DesignIconName } from '../theme/design-icons'
import { f } from '../theme/design'
import { useTheme, creerStyles } from '../theme/theme'

/** Barre de navigation. Un trait d'or glisse vers l'onglet choisi. */

const ONGLETS: Record<string, { label: string; icone: DesignIconName; actif: DesignIconName }> = {
  Accueil: { label: 'Accueil', icone: 'solar:home-2-linear', actif: 'solar:home-2-bold' },
  TV: { label: 'TV', icone: 'solar:play-circle-linear', actif: 'solar:play-circle-bold' },
  Parcours: { label: 'La foi', icone: 'solar:compass-linear', actif: 'solar:compass-bold' },
  Prier: { label: 'Prier', icone: 'solar:heart-linear', actif: 'solar:heart-bold' },
  Plus: { label: 'Plus', icone: 'solar:menu-dots-linear', actif: 'solar:menu-dots-bold' },
}

const TRAIT = 30

export function BarreOnglets({ state, navigation }: BottomTabBarProps) {
  const { d } = useTheme()
  const s = useStyles()
  const insets = useSafeAreaInsets()
  const reduit = useMouvementReduit()
  const [largeur, setLargeur] = useState(0)
  const [position] = useState(() => new Animated.Value(state.index))

  useEffect(() => {
    if (reduit) { position.setValue(state.index); return }
    const anim = Animated.spring(position, { toValue: state.index, speed: 16, bounciness: 7, useNativeDriver: true })
    anim.start()
    return () => anim.stop()
  }, [state.index, reduit, position])

  const pas = largeur / state.routes.length

  return (
    <View style={[s.barre, { paddingBottom: 8 + insets.bottom }]} onLayout={e => setLargeur(e.nativeEvent.layout.width)}>
      {largeur > 0 && (
        <Animated.View style={[s.trait, { transform: [{ translateX: Animated.add(Animated.multiply(position, pas), (pas - TRAIT) / 2) }] }]} />
      )}
      {state.routes.map((route, i) => {
        const def = ONGLETS[route.name]
        const actif = state.index === i
        const teinte = actif ? d.accent : d.mutedForeground
        const texte = actif ? d.or : teinte
        function appuyer() {
          const evt = navigation.emit({ type: 'tabPress', target: route.key, canPreventDefault: true })
          if (!actif && !evt.defaultPrevented) navigation.navigate(route.name, route.params)
        }
        return (
          <Appui key={route.key} onPress={appuyer} enfoncement={0.86} style={s.bouton} accessibilityRole="tab" accessibilityState={{ selected: actif }} accessibilityLabel={def.label}>
            <DesignIcon name={actif ? def.actif : def.icone} size={28} color={teinte} />
            <Text style={[s.label, { color: texte, fontFamily: actif ? f.bold : f.semibold }]}>{def.label}</Text>
          </Appui>
        )
      })}
    </View>
  )
}

const useStyles = creerStyles(d => ({
  barre: {
    flexDirection: 'row', alignItems: 'center', paddingTop: 8,
    backgroundColor: d.card, borderTopWidth: 1, borderTopColor: d.border,
    shadowColor: '#000', shadowOpacity: 0.08, shadowRadius: 15, shadowOffset: { width: 0, height: -4 }, elevation: 8,
  },
  trait: { position: 'absolute', top: -1, left: 0, width: TRAIT, height: 3, borderBottomLeftRadius: 3, borderBottomRightRadius: 3, backgroundColor: d.accent },
  bouton: { flex: 1, alignItems: 'center', gap: 3, paddingVertical: 4 },
  label: { fontSize: 13 },
}))
