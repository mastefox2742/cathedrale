import { useEffect, useRef, useState } from 'react'
import { Animated, View, Text, Linking } from 'react-native'
import { useNavigation } from '@react-navigation/native'
import { LinearGradient } from 'expo-linear-gradient'
import { DesignIcon } from '../../components/DesignIcon'
import { Appui, Apparition, PointVivant } from '../../components/mouvement'
import { BoutonRond, Entete, GrillePortes, LigneLien, type NomIcone, Porte, type Ton } from '../../components/ui'
import { r, f, ombre, plein, alpha } from '../../theme/design'
import { useTheme, creerStyles } from '../../theme/theme'
import { getDirectsAVenir, type Direct } from '../../services/mediation'
import { getAnnonces } from '../../services/annonces'

const IMG_HERO = require('../../../assets/archidiocese/hero.jpeg')

/** Les quatre portes d'entrée, telles que dans la maquette. */
const PORTES: { titre: string; sous: string; icone: NomIcone; ton: Ton; aller: (nav: any) => void }[] = [
  { titre: 'Horaires des messes', sous: 'Et des confessions', icone: 'church-fill', ton: 'or', aller: n => n.navigate('Horaires') },
  { titre: 'Évangile du jour', sous: 'Lire la Parole de Dieu', icone: 'solar:book-bookmark-bold', ton: 'vert', aller: n => n.navigate('Liturgie') },
  { titre: 'Prier', sous: 'Chapelet, intentions', icone: 'hands-praying-fill', ton: 'rouge', aller: n => n.navigate('Prier') },
  { titre: 'Découvrir la foi', sous: 'Pas à pas', icone: 'solar:compass-bold', ton: 'bleu', aller: n => n.navigate('Parcours') },
]

export function AccueilArchidioceseScreen() {
  const { d } = useTheme()
  const s = useStyles()
  const navigation = useNavigation<any>()
  const defilement = useRef(new Animated.Value(0)).current
  const [direct, setDirect] = useState<Direct | null>(null)
  const [nouveautes, setNouveautes] = useState(false)

  useEffect(() => {
    getDirectsAVenir().then(l => setDirect(l.find(x => x.statut === 'en_direct') ?? null)).catch(() => {})
    // « Nouveau » seulement s'il y a une annonce de moins de 7 jours.
    getAnnonces().then(a => setNouveautes(a.some(x => Date.now() - new Date(x.date + 'T12:00:00').getTime() < 7 * 864e5))).catch(() => {})
  }, [])

  return (
    <View style={s.page}>
      <Entete
        logo titre="Archidiocèse de Brazzaville"
        actions={<BoutonRond icone="solar:magnifer-linear" label="Rechercher" onPress={() => navigation.navigate('Recherche')} />}
      />

      <Animated.ScrollView
        contentContainerStyle={{ paddingBottom: 24 }} showsVerticalScrollIndicator={false} scrollEventThrottle={16}
        onScroll={Animated.event([{ nativeEvent: { contentOffset: { y: defilement } } }], { useNativeDriver: true })}
      >
        {/* ── Bandeau ── */}
        <View style={{ padding: 16 }}>
          <Apparition style={[s.hero, ombre.sm]}>
            <Animated.Image source={IMG_HERO} style={[s.heroImg, { transform: [
              { translateY: defilement.interpolate({ inputRange: [-200, 0, 260], outputRange: [0, 0, 36], extrapolate: 'clamp' }) },
              { scale: defilement.interpolate({ inputRange: [-200, 0], outputRange: [1.35, 1.12], extrapolate: 'clamp' }) },
            ] }]} />
            <LinearGradient colors={[d.navy, alpha(d.nuit, 0.8), 'transparent']} start={{ x: 0, y: 1 }} end={{ x: 0, y: 0 }} style={s.heroVoile}>
              <Text style={s.heroTitre}>« Venez et vous verrez »</Text>
              <Text style={s.heroTexte}>Que souhaitez-vous faire ?</Text>
            </LinearGradient>
          </Apparition>

          {/* ── Seulement pendant un direct ── */}
          {direct && (
            <Apparition rang={1} style={{ marginTop: 12 }}>
              <Appui onPress={() => Linking.openURL(direct.url)} style={[s.direct, ombre.sm]} accessibilityLabel={`En direct maintenant : ${direct.titre}. Regarder`}>
                <View style={s.directLecture}><DesignIcon name="solar:play-bold" size={24} color={d.navy} /></View>
                <View style={{ flex: 1, minWidth: 0 }}>
                  <View style={s.directSur}><PointVivant style={s.point} /><Text style={s.directSurTexte}>En direct maintenant</Text></View>
                  <Text style={s.directTitre} numberOfLines={2}>{direct.titre}</Text>
                </View>
              </Appui>
            </Apparition>
          )}

          {/* ── Portes d'entrée ── */}
          <GrillePortes style={{ marginTop: 12 }}>
            {PORTES.map((p, i) => <Porte key={p.titre} rang={i + 1} icone={p.icone} ton={p.ton} titre={p.titre} sous={p.sous} onPress={() => p.aller(navigation)} />)}
          </GrillePortes>

          <Apparition rang={5} style={{ marginTop: 12, gap: 12 }}>
            <LigneLien icone="map-pin" ton="or" titre="Trouver une paroisse" sous="Près de chez vous" onPress={() => navigation.navigate('Paroisses')} />
            <LigneLien icone="megaphone" ton={nouveautes ? 'rouge' : 'bleu'} titre="Annonces" sous={nouveautes ? 'Il y a du nouveau' : 'Les nouvelles de la paroisse'} onPress={() => navigation.navigate('Annonces')} />
          </Apparition>
        </View>
      </Animated.ScrollView>
    </View>
  )
}

const useStyles = creerStyles(d => ({
  page: { flex: 1, backgroundColor: d.background },

  hero: { borderRadius: r['2xl'], overflow: 'hidden', backgroundColor: d.nuit },
  heroImg: { width: '100%', height: 140, opacity: 0.45 },
  heroVoile: { ...plein, padding: 20, justifyContent: 'flex-end' },
  heroTitre: { fontFamily: f.bold, fontSize: 24, lineHeight: 30, color: d.white },
  heroTexte: { fontFamily: f.medium, fontSize: 17, lineHeight: 24, color: alpha(d.white, 0.9), marginTop: 4 },

  direct: { flexDirection: 'row', alignItems: 'center', gap: 14, backgroundColor: d.navy, borderRadius: r['2xl'], padding: 16, borderWidth: 1, borderColor: alpha(d.white, 0.1) },
  directLecture: { width: 54, height: 54, borderRadius: 27, backgroundColor: d.accent, alignItems: 'center', justifyContent: 'center' },
  directSur: { flexDirection: 'row', alignItems: 'center', gap: 6, alignSelf: 'flex-start', backgroundColor: d.direct, paddingHorizontal: 10, paddingVertical: 3, borderRadius: r.full },
  point: { width: 7, height: 7, borderRadius: 4, backgroundColor: d.white },
  directSurTexte: { fontFamily: f.bold, fontSize: 13, color: d.white },
  directTitre: { fontFamily: f.bold, fontSize: 17, lineHeight: 23, color: d.white, marginTop: 6 },
}))
