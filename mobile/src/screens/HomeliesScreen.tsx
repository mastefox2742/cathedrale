import { useEffect, useState } from 'react'
import { useAudioPlayer, useAudioPlayerStatus } from 'expo-audio'
import { View, Text } from 'react-native'
import { Screen } from '../components/Screen'
import { BackHeader, Card, TuileIcone, TitreSection, EtatVide, ChampRecherche } from '../components/ui'
import { Appui, Apparition, Cascade } from '../components/mouvement'
import { Icon } from '../components/Icon'
import { SkeletonRowList } from '../components/Skeleton'
import { r, f, ombre, alpha } from '../theme/design'
import { useTheme, creerStyles } from '../theme/theme'
import { getHomelies, type Homelie } from '../services/homelies'

function formatDate(iso: string) {
  try {
    return new Date(iso).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })
  } catch {
    return iso
  }
}

function formatTime(seconds: number) {
  if (!Number.isFinite(seconds) || seconds < 0) return '0:00'
  const m = Math.floor(seconds / 60)
  const s = Math.floor(seconds % 60).toString().padStart(2, '0')
  return `${m}:${s}`
}

function FeaturedPlayer({ homelie }: { homelie: Homelie }) {
  const { d, t } = useTheme()
  const styles = useStyles()
  const player = useAudioPlayer(homelie.audioUrl ?? null)
  const status = useAudioPlayerStatus(player)

  return (
    <View style={[styles.lecteur, ombre.sm]}>
      <Text style={[t.sur, { color: d.accent }]}>La plus récente</Text>
      <Text style={styles.lecteurTitre}>{homelie.titre}</Text>
      <Text style={styles.lecteurMeta}>{homelie.pretre} · {formatDate(homelie.date)}</Text>

      {homelie.audioUrl ? (
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14, marginTop: 18 }}>
          <Appui onPress={() => (status.playing ? player.pause() : player.play())} enfoncement={0.9} style={styles.lecture} accessibilityLabel={status.playing ? 'Pause' : 'Écouter'}>
            <Icon name={status.playing ? 'pause-fill' : 'play-fill'} size={24} color={d.navy} />
          </Appui>
          <View style={{ flex: 1 }}>
            <View style={styles.piste}>
              <View style={[styles.rempli, { width: `${status.duration ? (status.currentTime / status.duration) * 100 : 0}%` }]} />
            </View>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 6 }}>
              <Text style={styles.lecteurMeta}>{formatTime(status.currentTime)}</Text>
              <Text style={styles.lecteurMeta}>{formatTime(status.duration)}</Text>
            </View>
          </View>
        </View>
      ) : (
        <Text style={[t.sous, { marginTop: 12, color: alpha(d.white, 0.8) }]} numberOfLines={5}>{homelie.texte}</Text>
      )}
    </View>
  )
}

export function HomeliesScreen() {
  const { d, t } = useTheme()
  const [search, setSearch] = useState('')
  const [homelies, setHomelies] = useState<Homelie[]>([])
  const [loading, setLoading] = useState(true)
  const [openIndex, setOpenIndex] = useState<number | null>(null)

  useEffect(() => {
    getHomelies().then(setHomelies).catch(() => setHomelies([])).finally(() => setLoading(false))
  }, [])

  const filtered = homelies.filter((h) => h.titre.toLowerCase().includes(search.toLowerCase()) || h.pretre.toLowerCase().includes(search.toLowerCase()))
  const [featured, ...rest] = filtered

  return (
    <Screen entete={<BackHeader title="Homélies" />}>
      <Cascade style={{ paddingHorizontal: 16, paddingTop: 16, gap: 12 }}>
        {homelies.length > 6 && <ChampRecherche value={search} onChangeText={setSearch} placeholder="Nom du prêtre ou sujet" />}
        {loading ? <SkeletonRowList count={4} /> : !featured ? (
          <EtatVide icone="headphones" texte={homelies.length ? 'Aucune homélie ne correspond à cette recherche.' : 'Les homélies seront bientôt disponibles ici.'} />
        ) : <FeaturedPlayer homelie={featured} />}
        {rest.length > 0 && <TitreSection titre="Les précédentes" style={{ marginTop: 12 }} />}
        {rest.map((h, i) => (
          <Card key={h.id ?? i} style={{ padding: 0 }}>
            <Appui onPress={() => setOpenIndex(openIndex === i ? null : i)} enfoncement={0.985} accessibilityState={{ expanded: openIndex === i }} style={{ flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14 }}>
              <TuileIcone icone={h.audioUrl ? 'headphones' : 'file-text'} />
              <View style={{ flex: 1, minWidth: 0 }}>
                <Text style={t.titre} numberOfLines={2}>{h.titre}</Text>
                <Text style={t.petit} numberOfLines={1}>{h.pretre} · {formatDate(h.date)}</Text>
              </View>
              <View style={{ transform: [{ rotate: openIndex === i ? '-90deg' : '90deg' }] }}><Icon name="caret-right" size={18} color={d.mutedForeground} /></View>
            </Appui>
            {openIndex === i && <Apparition style={{ paddingHorizontal: 14, paddingBottom: 16 }}><Text style={t.corps}>{h.texte}</Text></Apparition>}
          </Card>
        ))}
      </Cascade>
    </Screen>
  )
}

const useStyles = creerStyles(d => ({
  lecteur: { backgroundColor: d.primary, borderRadius: r['2xl'], padding: 20 },
  lecteurTitre: { fontFamily: f.bold, fontSize: 19, lineHeight: 26, color: d.white, marginTop: 8 },
  lecteurMeta: { fontFamily: f.regular, fontSize: 14, lineHeight: 19, color: alpha(d.white, 0.75), marginTop: 2 },
  lecture: { width: 56, height: 56, borderRadius: 28, backgroundColor: d.accent, alignItems: 'center', justifyContent: 'center' },
  piste: { height: 6, borderRadius: 3, backgroundColor: alpha(d.white, 0.2), overflow: 'hidden' },
  rempli: { height: 6, borderRadius: 3, backgroundColor: d.accent },
}))
