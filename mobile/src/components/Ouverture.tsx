import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Animated, Easing, Image, Pressable, View, useWindowDimensions } from 'react-native'
import { LinearGradient } from 'expo-linear-gradient'
import Svg, { Defs, RadialGradient, Rect, Stop } from 'react-native-svg'
import * as SplashScreen from 'expo-splash-screen'
import { StatusBar } from 'expo-status-bar'
import { f, plein } from '../theme/design'
import { useTheme, creerStyles } from '../theme/theme'
import { Facade, FACADE } from './Facade'
import { OuvertureContext, doux, useMouvementReduit } from './mouvement'

/**
 * Lancement de l'application. La croix de l'écran de démarrage s'élève au
 * sommet de la flèche, une lumière dorée dessine la cathédrale, puis la
 * façade s'ouvre en deux comme les portes d'une église : « Venez et vous
 * verrez ». Un toucher passe directement à l'ouverture.
 *
 * Les deux battants montrent la même scène, chacun coupé à sa moitié ; une
 * seule série de valeurs les anime, uniquement en opacité et transformations.
 */

/** Même taille que l'image de l'écran de démarrage natif (app.json, imageWidth). */
const CROIX = 120
/** Centre et hauteur de la croix dans le dessin de la façade. */
const CROIX_Y = 22
const CROIX_H = 28

export function Ouverture({ children }: { children: ReactNode }) {
  const { d, mode } = useTheme()
  const s = useStyles()
  const { width, height } = useWindowDimensions()
  const reduit = useMouvementReduit()
  const [ouvert, setOuvert] = useState(false)
  const [finie, setFinie] = useState(false)
  const partie = useRef(false)
  const [v] = useState(() => ({
    lueur: new Animated.Value(0),
    montee: new Animated.Value(0),
    trace: new Animated.Value(0),
    halo: new Animated.Value(0),
    titre: new Animated.Value(0),
    devise: new Animated.Value(0),
    fente: new Animated.Value(0),
    portes: new Animated.Value(0),
    voile: new Animated.Value(1),
  }))

  function ouvrir() {
    if (partie.current) return
    partie.current = true
    setOuvert(true)
    if (reduit) {
      Animated.timing(v.voile, { toValue: 0, duration: 250, useNativeDriver: true }).start(() => setFinie(true))
      return
    }
    Animated.sequence([
      Animated.timing(v.fente, { toValue: 1, duration: 260, easing: Easing.out(Easing.quad), useNativeDriver: true }),
      Animated.timing(v.portes, { toValue: 1, duration: 820, easing: Easing.bezier(0.7, 0, 0.2, 1), useNativeDriver: true }),
    ]).start(() => setFinie(true))
  }

  useEffect(() => {
    if (reduit === undefined) return
    if (reduit) {
      for (const x of [v.lueur, v.montee, v.trace, v.titre, v.devise]) x.setValue(1)
      const t = setTimeout(ouvrir, 900)
      return () => clearTimeout(t)
    }
    const vers = (x: Animated.Value, duration: number, delay: number, easing: (n: number) => number = doux) =>
      Animated.timing(x, { toValue: 1, duration, delay, easing, useNativeDriver: true })
    const scene = Animated.parallel([
      vers(v.lueur, 1500, 100, Easing.out(Easing.quad)),
      vers(v.montee, 900, 200, Easing.inOut(Easing.cubic)),
      vers(v.trace, 1150, 420, Easing.inOut(Easing.quad)),
      vers(v.halo, 900, 1050, Easing.out(Easing.cubic)),
      vers(v.titre, 650, 1250),
      vers(v.devise, 650, 1450),
    ])
    scene.start()
    const t = setTimeout(ouvrir, 2350)
    return () => { clearTimeout(t); scene.stop() }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reduit])

  const L = Math.min(width * 0.86, 380, height * 0.52)
  const k = L / FACADE.largeur
  const H = k * FACADE.hauteur
  // La façade est posée un peu au-dessus du milieu, le titre dessous.
  const haut = height / 2 - H * 0.66

  const entre = (x: Animated.Value, a: number, b: number) => x.interpolate({ inputRange: [0, 1], outputRange: [a, b] })

  const scene = (
    <View style={{ width, height }}>
      <LinearGradient colors={['#0B2942', '#0B2942', '#164A74']} locations={[0, 0.45, 1]} style={plein} />

      {/* Lueur qui s'éveille derrière la flèche */}
      <Animated.View style={{ position: 'absolute', left: width / 2 - 260, top: haut + CROIX_Y * k - 260, opacity: v.lueur, transform: [{ scale: entre(v.lueur, 0.5, 1.15) }] }}>
        <Svg width={520} height={520}>
          <Defs>
            <RadialGradient id="lueur" cx="50%" cy="50%" r="50%">
              <Stop offset="0" stopColor="#E9C46A" stopOpacity={0.42} />
              <Stop offset="0.35" stopColor="#C89B3C" stopOpacity={0.16} />
              <Stop offset="1" stopColor="#C89B3C" stopOpacity={0} />
            </RadialGradient>
          </Defs>
          <Rect width={520} height={520} fill="url(#lueur)" />
        </Svg>
      </Animated.View>

      {/* Anneau de lumière quand la croix atteint le sommet */}
      <Animated.View style={[s.halo, { left: width / 2 - 70, top: haut + CROIX_Y * k - 70, opacity: v.halo.interpolate({ inputRange: [0, 0.15, 1], outputRange: [0, 0.8, 0] }), transform: [{ scale: entre(v.halo, 0.2, 1.7) }] }]} />

      {/* Façade révélée du sol au ciel : le cadre monte, le dessin reste en place */}
      <Animated.View style={{ position: 'absolute', left: (width - L) / 2, top: haut, width: L, height: H, overflow: 'hidden', transform: [{ translateY: entre(v.trace, H, 0) }] }}>
        <Animated.View style={{ transform: [{ translateY: entre(v.trace, -H, 0) }] }}>
          <Facade largeur={L} couleur="#E3BE68" />
        </Animated.View>
        <Animated.View style={[s.front, { opacity: v.trace.interpolate({ inputRange: [0, 0.1, 0.85, 1], outputRange: [0, 1, 1, 0] }) }]}>
          <LinearGradient colors={['rgba(233,196,106,0.5)', 'rgba(233,196,106,0)']} style={plein} />
        </Animated.View>
      </Animated.View>

      {/* Croix : part du centre, comme sur l'écran de démarrage */}
      <Animated.View style={{
        position: 'absolute', left: (width - CROIX) / 2, top: (height - CROIX) / 2, width: CROIX, height: CROIX,
        transform: [{ translateY: entre(v.montee, 0, haut + CROIX_Y * k - height / 2) }, { scale: entre(v.montee, 1, (CROIX_H * k) / 100) }],
      }}>
        <Image source={require('../../assets/croix-lancement.png')} style={{ width: CROIX, height: CROIX }} fadeDuration={0} />
      </Animated.View>

      <View style={[s.textes, { top: haut + H + 30 }]}>
        <Animated.Text style={[s.surtitre, { opacity: v.titre, transform: [{ translateY: entre(v.titre, 14, 0) }] }]}>ARCHIDIOCÈSE DE BRAZZAVILLE</Animated.Text>
        <Animated.View style={[s.filet, { opacity: v.titre, transform: [{ scaleX: v.titre }] }]} />
        <Animated.Text style={[s.devise, { opacity: v.devise, transform: [{ translateY: entre(v.devise, 16, 0) }] }]}>« Venez et vous verrez »</Animated.Text>
      </View>
    </View>
  )

  // Un pixel de recouvrement : aucun jour entre les battants avant l'ouverture.
  const gauche = Math.ceil(width / 2)

  return (
    <OuvertureContext.Provider value={ouvert}>
      <View style={{ flex: 1, backgroundColor: d.navy }} onLayout={() => { SplashScreen.hideAsync().catch(() => {}) }}>
        {/* L'application s'approche pendant que les portes s'écartent */}
        <Animated.View style={{ flex: 1, transform: finie || reduit ? undefined : [{ scale: entre(v.portes, 0.94, 1) }] }}>{children}</Animated.View>

        <StatusBar style={ouvert && mode === 'clair' ? 'dark' : 'light'} />
        {!finie && (
          <Animated.View style={[plein, { opacity: v.voile, overflow: 'hidden' }]}>
            <Animated.View pointerEvents="none" style={[plein, { backgroundColor: mode === 'sombre' ? '#7A5C1C' : '#F6E7C1', opacity: v.portes.interpolate({ inputRange: [0, 0.01, 0.2, 0.9], outputRange: [0, 1, 0.9, 0], extrapolate: 'clamp' }) }]} />
            <Animated.View style={[s.battant, { left: 0, width: gauche + 1, transform: [{ translateX: entre(v.portes, 0, -gauche - 1) }] }]}>
              {scene}
            </Animated.View>
            <Animated.View style={[s.battant, { left: gauche, width: width - gauche, transform: [{ translateX: entre(v.portes, 0, width - gauche) }] }]} aria-hidden>
              <View style={{ marginLeft: -gauche }}>{scene}</View>
            </Animated.View>
            {/* Le jour qui filtre entre les battants */}
            <Animated.View pointerEvents="none" style={[s.fente, { left: width / 2 - 1.5, opacity: v.portes.interpolate({ inputRange: [0, 0.2], outputRange: [1, 0], extrapolate: 'clamp' }), transform: [{ scaleY: v.fente }] }]} />
            <Pressable style={plein} onPress={ouvrir} accessibilityLabel="Entrer dans l'application" />
          </Animated.View>
        )}
      </View>
    </OuvertureContext.Provider>
  )
}

const useStyles = creerStyles(d => ({
  battant: { position: 'absolute', top: 0, bottom: 0, overflow: 'hidden' },
  halo: { position: 'absolute', width: 140, height: 140, borderRadius: 70, borderWidth: 1.5, borderColor: '#E9C46A' },
  front: { position: 'absolute', top: 0, left: 0, right: 0, height: 26 },
  textes: { position: 'absolute', left: 0, right: 0, alignItems: 'center', paddingHorizontal: 24 },
  surtitre: { fontFamily: f.bold, fontSize: 12, letterSpacing: 2.4, color: '#E3BE68', textAlign: 'center' },
  filet: { width: 44, height: 2, borderRadius: 1, backgroundColor: d.accent, marginVertical: 14 },
  devise: { fontFamily: f.bold, fontSize: 23, lineHeight: 30, color: d.white, textAlign: 'center' },
  fente: { position: 'absolute', top: 0, bottom: 0, width: 3, backgroundColor: '#FBE9B7' },
}))
