import { useEffect, useState } from 'react'
import { View, Text, Linking, Image } from 'react-native'
import { Screen } from '../components/Screen'
import { BackHeader, Card, EtatVide } from '../components/ui'
import { Cascade, PointVivant } from '../components/mouvement'
import { Icon } from '../components/Icon'
import { SkeletonList } from '../components/Skeleton'
import { r, f, ombre, plein } from '../theme/design'
import { dateDuJour, heureLisible } from '../lib/dates'
import { useTheme, creerStyles } from '../theme/theme'
import { getEvenements, type Evenement } from '../services/evenements'

const IMG_MESSE = require('../../assets/archidiocese/messe.jpeg')

function fmtDate(iso: string, heure?: string) {
  try {
    const d = new Date(iso + 'T12:00:00')
    const date = d.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' })
    return heure ? `${date}, ${heureLisible(heure)}` : date
  } catch {
    return iso
  }
}

function EvenementCard({ ev }: { ev: Evenement }) {
  const { d, t } = useTheme()
  const styles = useStyles()
  return (
    <Card onPress={() => Linking.openURL(ev.url)} style={{ padding: 0, overflow: 'hidden' }}>
      <View style={{ aspectRatio: 16 / 9, backgroundColor: d.nuit }}>
        <Image source={ev.thumbnail ? { uri: ev.thumbnail } : IMG_MESSE} style={{ width: '100%', height: '100%', opacity: ev.thumbnail ? 1 : 0.5 }} />
        {ev.estEnLive && <View style={styles.voile}><View style={[styles.lecture, ombre.sm]}><Icon name="play-fill" size={22} color={d.navy} /></View></View>}
        {ev.estEnLive && (
          <View style={styles.direct}><PointVivant style={styles.point} /><Text style={styles.directTexte}>En direct maintenant</Text></View>
        )}
      </View>
      <View style={{ padding: 16 }}>
        <Text style={[t.titre, { fontSize: 17, lineHeight: 23, marginTop: 2 }]}>{ev.titre}</Text>
        <Text style={[t.petit, { marginTop: 2 }]}>{fmtDate(ev.date, ev.heure)}</Text>
        {ev.description && <Text style={[t.sous, { marginTop: 8 }]}>{ev.description}</Text>}
      </View>
    </Card>
  )
}

export function EvenementsScreen() {
  const [events, setEvents] = useState<Evenement[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    setLoading(true)
    getEvenements()
      .then(l => setEvents(l.filter(e => e.estEnLive || (e.type === 'evenement' && e.date.slice(0, 10) >= dateDuJour())).sort((a, b) => Number(!!b.estEnLive) - Number(!!a.estEnLive) || a.date.localeCompare(b.date))))
      .catch(() => setEvents([]))
      .finally(() => setLoading(false))
  }, [])

  return (
    <Screen entete={<BackHeader title="Agenda" />}>
      <Cascade style={{ paddingHorizontal: 16, paddingTop: 16, gap: 12 }}>
        {loading ? <SkeletonList count={3} /> : events.length === 0 ? (
          <EtatVide texte="Aucun rendez-vous pour le moment. Revenez bientôt." />
        ) : events.map(ev => <EvenementCard key={ev.id} ev={ev} />)}
      </Cascade>
    </Screen>
  )
}

const useStyles = creerStyles(d => ({
  voile: { ...plein, backgroundColor: 'rgba(0,0,0,0.2)', alignItems: 'center', justifyContent: 'center' },
  lecture: { width: 52, height: 52, borderRadius: 26, backgroundColor: d.accent, alignItems: 'center', justifyContent: 'center' },
  direct: { position: 'absolute', top: 12, left: 12, flexDirection: 'row', alignItems: 'center', gap: 5, backgroundColor: d.direct, paddingHorizontal: 10, paddingVertical: 4, borderRadius: r.full },
  directTexte: { fontFamily: f.extrabold, fontSize: 13, color: d.white },
  point: { width: 6, height: 6, borderRadius: 4, backgroundColor: d.white },
}))
