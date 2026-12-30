import { useEffect, useMemo, useState } from 'react'
import { useNavigation } from '@react-navigation/native'
import { LinearGradient } from 'expo-linear-gradient'
import * as Notifications from 'expo-notifications'
import { View, Text, ScrollView, Alert, Linking, Image, Platform, Share } from 'react-native'
import { Entete, BoutonRond, Chip, BandePuces, PrimaryButton } from '../../components/ui'
import { Appui, Cascade, PointVivant } from '../../components/mouvement'
import { DesignIcon } from '../../components/DesignIcon'
import { r, f, plein, alpha, ombre } from '../../theme/design'
import { useTheme, creerStyles } from '../../theme/theme'
import { getDirectsAVenir, getVideos, getPlaylists, compterVue, type Direct, type Video, type Playlist } from '../../services/mediation'

const IMG_MESSE = require('../../../assets/archidiocese/messe.jpeg')
const IMG_PARCOURS = require('../../../assets/archidiocese/parcours.jpeg')
const IMG_TEMOIGNAGE = require('../../../assets/archidiocese/temoignage.jpeg')
const IMG_HERO = require('../../../assets/archidiocese/hero.jpeg')
const IMAGES = [IMG_PARCOURS, IMG_TEMOIGNAGE, IMG_HERO]

/** Filtres de la maquette ; une vidéo correspond si son thème, son public ou son titre contient un de ces mots. */
const DECOUVRIR = 'Découvrir la foi'

const FILTRES: { label: string; mots: RegExp | null }[] = [
  { label: 'Toutes', mots: null },
  { label: 'Messes', mots: /messe|liturg|eucharist|célébration|celebration/i },
  { label: 'Enseignements', mots: /enseign|catéch|catech|formation|conférence/i },
  { label: DECOUVRIR, mots: null },
  { label: 'Témoignages', mots: /témoign|temoign|conversion/i },
  { label: 'Jeunes', mots: /jeun/i },
  { label: 'Chapelet', mots: /chapelet|rosaire/i },
]

function correspond(v: Video, mots: RegExp | null) {
  return !mots || mots.test(`${v.theme ?? ''} ${v.publicCible ?? ''} ${v.titre}`)
}

function quand(iso: string) {
  const x = new Date(iso)
  return `${x.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' })} à ${x.getHours()} h${x.getMinutes() ? ' ' + String(x.getMinutes()).padStart(2, '0') : ''}`
}

export function TvArchidioceseScreen() {
  const { d } = useTheme()
  const s = useStyles()
  const navigation = useNavigation<any>()
  const [directs, setDirects] = useState<Direct[]>([])
  const [videos, setVideos] = useState<Video[]>([])
  const [playlists, setPlaylists] = useState<Playlist[]>([])
  const [filtre, setFiltre] = useState('Toutes')

  useEffect(() => {
    getDirectsAVenir().then(setDirects).catch(() => {})
    getVideos().then(setVideos).catch(() => {})
    getPlaylists().then(setPlaylists).catch(() => {})
  }, [])

  const enCours = directs.find(x => x.statut === 'en_direct') ?? null
  const prochain = directs.find(x => x.statut === 'programme') ?? null
  /** Vidéos choisies par l'équipe pour ceux qui découvrent la foi. */
  const decouvrir = useMemo(() => new Set(playlists.filter(p => p.publicCible === 'decouvre').flatMap(p => p.evenementIds)), [playlists])
  const garder = (v: Video, x: typeof FILTRES[number]) => x.label === DECOUVRIR ? decouvrir.has(v.id) || v.publicCible === 'decouvre' : correspond(v, x.mots)
  // On ne propose que les catégories qui contiennent quelque chose.
  const filtres = FILTRES.filter(x => !x.mots && x.label !== DECOUVRIR || videos.some(v => garder(v, x)))
  const actif = filtres.find(x => x.label === filtre) ?? filtres[0]
  const replays = videos.filter(v => garder(v, actif))

  // Bandeau : le direct en cours, sinon la dernière vidéo publiée.
  const aLaUne = enCours
    ? { titre: enCours.titre, sous: enCours.description || enCours.intervenant || '', url: enCours.url, image: null as string | null, id: null as string | null }
    : videos[0] ? { titre: videos[0].titre, sous: videos[0].intervenant || '', url: videos[0].url, image: videos[0].thumbnail, id: videos[0].id } : null

  function regarder(url: string, id?: string | null) {
    if (id) compterVue(id)
    Linking.openURL(url)
  }

  async function partager() {
    if (!aLaUne) return
    await Share.share({ message: `${aLaUne.titre} — ${aLaUne.url}` }).catch(() => {})
  }

  async function rappel(dct: Direct) {
    if (Platform.OS === 'web') { Alert.alert('Rappel', 'Les rappels sont disponibles dans l’application mobile.'); return }
    const moment = new Date(new Date(dct.debut).getTime() - 10 * 60 * 1000)
    if (moment.getTime() <= Date.now()) { Alert.alert('Rappel', 'Ce direct commence bientôt !'); return }
    const { status } = await Notifications.requestPermissionsAsync()
    if (status !== 'granted') { Alert.alert('Notifications désactivées', 'Autorisez les notifications pour recevoir le rappel.'); return }
    await Notifications.scheduleNotificationAsync({
      content: { title: 'Direct dans 10 minutes', body: dct.titre, data: { url: dct.url } },
      trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: moment },
    })
    Alert.alert('Rappel programmé', `Vous serez prévenu 10 minutes avant : ${dct.titre}`)
  }

  return (
    <View style={s.page}>
      <Entete
        icone="solar:play-bold" titre="Archidiocèse TV" sous="Messes et vidéos"
        actions={<BoutonRond icone="solar:magnifer-linear" label="Rechercher" onPress={() => navigation.navigate('Recherche')} />}
      />

      <ScrollView contentContainerStyle={{ paddingBottom: 24 }} showsVerticalScrollIndicator={false}>
        {/* ── Direct / à la une ── */}
        {aLaUne ? (
          <View style={s.hero}>
            <Image source={aLaUne.image ? { uri: aLaUne.image } : IMG_MESSE} style={s.image} />
            <LinearGradient colors={[d.ink, alpha(d.ink, 0.8), alpha(d.ink, 0.1), alpha(d.ink, 0.5)]} locations={[0, 0.45, 0.8, 1]} start={{ x: 0, y: 1 }} end={{ x: 0, y: 0 }} style={[plein, s.heroVoile]}>
              <View style={[s.row, { justifyContent: 'space-between' }]}>
                <View style={[s.badgeDirect, !enCours && { backgroundColor: d.accent }]}>
                  {enCours ? <PointVivant style={s.point} /> : <View style={s.point} />}
                  <Text style={[s.badgeDirectTexte, !enCours && { color: d.ink }]}>{enCours ? 'En direct maintenant' : 'À voir'}</Text>
                </View>
              </View>
              <View>
                <Text style={s.heroTitre} numberOfLines={2}>{aLaUne.titre}</Text>
                {!!aLaUne.sous && <Text style={s.heroSous} numberOfLines={1}>{aLaUne.sous}</Text>}
                <View style={[s.row, { gap: 12, marginTop: 12 }]}>
                  <PrimaryButton variante="or" icon="solar:play-bold" label="Regarder" onPress={() => regarder(aLaUne.url, aLaUne.id)} />
                  <Appui onPress={partager} style={s.boutonVerre}>
                    <DesignIcon name="solar:share-linear" size={16} color={d.white} />
                    <Text style={s.boutonVerreTexte}>Partager</Text>
                  </Appui>
                </View>
              </View>
            </LinearGradient>
          </View>
        ) : (
          <View style={s.hero}>
            <Image source={IMG_MESSE} style={[s.image, { opacity: 0.6 }]} />
            <LinearGradient colors={[d.ink, alpha(d.ink, 0.15)]} start={{ x: 0, y: 1 }} end={{ x: 0, y: 0 }} style={[plein, s.heroVoile, { justifyContent: 'flex-end' }]}>
              <Text style={s.heroTitre}>La chaîne sera bientôt en ligne</Text>
              <Text style={s.heroSous}>Messes en direct, enseignements et témoignages du diocèse.</Text>
            </LinearGradient>
          </View>
        )}

        {/* ── Prochain direct ── */}
        {prochain && (
          <View style={{ padding: 16 }}>
            <View style={s.prochain}>
              <View style={[s.row, { gap: 12 }]}>
                <View style={s.prochainIcone}><DesignIcon name="solar:calendar-date-bold" size={22} color={d.accent} /></View>
                <View style={{ flex: 1, minWidth: 0 }}>
                  <Text style={s.prochainSur}>Prochain direct</Text>
                  <Text style={s.prochainTitre} numberOfLines={2}>{prochain.titre}</Text>
                  <Text style={s.temoignageMeta}>{quand(prochain.debut)}</Text>
                </View>
              </View>
              <PrimaryButton petit variante="clair" icon="solar:bell-linear" label="Me prévenir" onPress={() => rappel(prochain)} />
            </View>
          </View>
        )}

        {/* ── Replays (selon le filtre) ── */}
        <View style={{ paddingVertical: 8 }}>
          <View style={s.entete}><Text style={s.titreSection}>Les vidéos</Text></View>
          {filtres.length > 2 && (
            <BandePuces>
              {filtres.map(x => <Chip key={x.label} label={x.label} active={x === actif} onPress={() => setFiltre(x.label)} />)}
            </BandePuces>
          )}
          {replays.length === 0 ? (
            <Text style={[s.temoignageMeta, { paddingHorizontal: 16 }]}>Les vidéos apparaîtront ici.</Text>
          ) : (
            <Cascade style={{ paddingHorizontal: 16, gap: 10 }}>
              {replays.slice(0, 20).map((v, i) => (
                <Appui key={v.id} onPress={() => regarder(v.url, v.id)} style={s.temoignage}>
                  <Image source={v.thumbnail ? { uri: v.thumbnail } : IMAGES[i % 3]} style={s.temoignageImage} />
                  <View style={{ flex: 1, minWidth: 0 }}>
                    <Text style={s.temoignageTitre} numberOfLines={2}>{v.titre}</Text>
                    <Text style={s.temoignageMeta}>{new Date(v.date + 'T12:00:00').toLocaleDateString('fr-FR', { day: 'numeric', month: 'long' })}</Text>
                  </View>
                  <DesignIcon name="solar:play-circle-bold" size={34} color={d.accent} />
                </Appui>
              ))}
            </Cascade>
          )}
        </View>
      </ScrollView>
    </View>
  )
}

const useStyles = creerStyles(d => ({
  page: { flex: 1, backgroundColor: d.background },
  row: { flexDirection: 'row', alignItems: 'center' },

  hero: { width: '100%', aspectRatio: 16 / 10, backgroundColor: d.ink, overflow: 'hidden' },
  image: { ...plein, width: '100%', height: '100%' },
  heroVoile: { padding: 16, justifyContent: 'space-between' },
  badgeDirect: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: d.direct, paddingHorizontal: 10, paddingVertical: 4, borderRadius: r.full },
  point: { width: 6, height: 6, borderRadius: 3, backgroundColor: d.white },
  badgeDirectTexte: { fontFamily: f.extrabold, fontSize: 13, color: d.white },
  heroTitre: { fontFamily: f.bold, fontSize: 22, lineHeight: 28, color: d.white, marginTop: 2 },
  heroSous: { fontFamily: f.regular, fontSize: 15, color: alpha(d.white, 0.75), marginTop: 2 },
  boutonVerre: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: alpha(d.white, 0.15), paddingHorizontal: 14, minHeight: 54, borderRadius: r.xl },
  boutonVerreTexte: { fontFamily: f.semibold, fontSize: 15, color: d.white },


  prochain: { ...ombre.xs, backgroundColor: d.card, borderWidth: 1, borderColor: alpha(d.border, 0.8), borderRadius: r['2xl'], padding: 16, gap: 14 },
  prochainIcone: { width: 40, height: 40, borderRadius: r.xl, backgroundColor: alpha(d.accent, 0.15), alignItems: 'center', justifyContent: 'center' },
  prochainSur: { fontFamily: f.bold, fontSize: 13, color: d.or },
  prochainTitre: { fontFamily: f.bold, fontSize: 16, lineHeight: 22, color: d.titre },

  entete: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, marginBottom: 10 },
  titreSection: { fontFamily: f.bold, fontSize: 18, lineHeight: 23, color: d.titre },
  temoignage: { ...ombre.xs, flexDirection: 'row', alignItems: 'center', gap: 10, padding: 8, backgroundColor: d.card, borderWidth: 1, borderColor: alpha(d.border, 0.8), borderRadius: r.xl },
  temoignageImage: { width: 104, height: 74, borderRadius: r.lg },
  temoignageTitre: { fontFamily: f.bold, fontSize: 16, lineHeight: 22, color: d.titre },
  temoignageMeta: { fontFamily: f.regular, fontSize: 14, color: d.mutedForeground, marginTop: 4 },
}))
