import { Children, createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react'
import { AccessibilityInfo, Animated, Easing, Pressable, type PressableProps, type StyleProp, type View, type ViewStyle } from 'react-native'

/**
 * Mouvement de l'application. Tout passe par le pilote natif (opacité et
 * transformations uniquement) pour rester fluide sur les petits téléphones,
 * et s'efface si la personne a demandé à réduire les animations.
 */

export const doux = Easing.bezier(0.22, 1, 0.36, 1)

/** Vrai dès que l'animation de lancement s'ouvre : l'accueil entre à ce moment-là. */
export const OuvertureContext = createContext(true)

let reduitConnu: boolean | undefined

/** undefined tant que le réglage du téléphone n'est pas lu. */
export function useMouvementReduit(): boolean | undefined {
  const [reduit, setReduit] = useState(reduitConnu)
  useEffect(() => {
    let actif = true
    const noter = (v: boolean) => { reduitConnu = v; if (actif) setReduit(v) }
    AccessibilityInfo.isReduceMotionEnabled().then(noter).catch(() => noter(false))
    const abonnement = AccessibilityInfo.addEventListener('reduceMotionChanged', noter)
    return () => { actif = false; abonnement?.remove() }
  }, [])
  return reduit
}

/** Entrée en scène d'un bloc : il monte légèrement en apparaissant, après ceux qui le précèdent. */
export function Apparition({ children, rang = 0, style }: { children: ReactNode; rang?: number; style?: StyleProp<ViewStyle> }) {
  const reduit = useMouvementReduit()
  const ouvert = useContext(OuvertureContext)
  const [v] = useState(() => new Animated.Value(0))

  useEffect(() => {
    if (!ouvert || reduit === undefined) return
    if (reduit) { v.setValue(1); return }
    const anim = Animated.timing(v, { toValue: 1, duration: 520, delay: Math.min(rang, 7) * 65, easing: doux, useNativeDriver: true })
    anim.start()
    return () => anim.stop()
    // Le rang n'est lu qu'à l'entrée : une liste qui se réordonne ne rejoue pas l'animation.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ouvert, reduit, v])

  return (
    <Animated.View style={[style, { opacity: v, transform: [{ translateY: v.interpolate({ inputRange: [0, 1], outputRange: [18, 0] }) }] }]}>
      {children}
    </Animated.View>
  )
}

/** Conteneur dont chaque enfant entre à la suite du précédent. */
export function Cascade({ children, style, depart = 0 }: { children: ReactNode; style?: StyleProp<ViewStyle>; depart?: number }) {
  return (
    <Animated.View style={style}>
      {Children.toArray(children).map((enfant, i) => (
        <Apparition key={(enfant as { key?: string }).key ?? i} rang={depart + i}>{enfant}</Apparition>
      ))}
    </Animated.View>
  )
}

const PressableAnime = Animated.createAnimatedComponent(Pressable)

/** Pressable qui s'enfonce sous le doigt et revient avec un léger rebond. */
export function Appui({ style, onPressIn, onPressOut, enfoncement = 0.97, ...props }: PressableProps & { enfoncement?: number; ref?: React.Ref<View> }) {
  const echelle = useRef(new Animated.Value(1)).current
  const [presse, setPresse] = useState(false)
  const vers = (toValue: number) =>
    Animated.spring(echelle, { toValue, speed: 40, bounciness: toValue === 1 ? 8 : 0, useNativeDriver: true }).start()
  const base = typeof style === 'function' ? style({ pressed: presse, hovered: false } as never) : style

  return (
    <PressableAnime
      accessibilityRole="button"
      {...props}
      onPressIn={e => { setPresse(true); vers(enfoncement); onPressIn?.(e) }}
      onPressOut={e => { setPresse(false); vers(1); onPressOut?.(e) }}
      style={[base, { transform: [{ scale: echelle }] }] as never}
    />
  )
}

/** Point « en direct » qui bat doucement. */
export function PointVivant({ style }: { style?: StyleProp<ViewStyle> }) {
  const reduit = useMouvementReduit()
  const [v] = useState(() => new Animated.Value(1))
  useEffect(() => {
    if (reduit !== false) return
    const boucle = Animated.loop(Animated.sequence([
      Animated.timing(v, { toValue: 0.25, duration: 700, easing: Easing.inOut(Easing.quad), useNativeDriver: true }),
      Animated.timing(v, { toValue: 1, duration: 700, easing: Easing.inOut(Easing.quad), useNativeDriver: true }),
    ]))
    boucle.start()
    return () => { boucle.stop(); v.setValue(1) }
  }, [reduit, v])
  return <Animated.View style={[style, { opacity: v }]} />
}

/** Barre de progression qui se remplit jusqu'à sa valeur (0 à 100). */
export function Progression({ valeur, piste, remplie }: { valeur: number; piste: StyleProp<ViewStyle>; remplie: StyleProp<ViewStyle> }) {
  const reduit = useMouvementReduit()
  const [largeur, setLargeur] = useState(0)
  const [v] = useState(() => new Animated.Value(0))
  useEffect(() => {
    if (reduit === undefined) return
    if (reduit) { v.setValue(valeur); return }
    const anim = Animated.timing(v, { toValue: valeur, duration: 900, delay: 250, easing: doux, useNativeDriver: true })
    anim.start()
    return () => anim.stop()
  }, [valeur, reduit, v])
  return (
    <Animated.View style={[piste, { overflow: 'hidden' }]} onLayout={e => setLargeur(e.nativeEvent.layout.width)}>
      <Animated.View style={[remplie, { width: '100%', transform: [{ translateX: v.interpolate({ inputRange: [0, 100], outputRange: [-largeur, 0] }) }] }]} />
    </Animated.View>
  )
}
