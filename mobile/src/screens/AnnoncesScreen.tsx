import { useEffect, useState } from 'react'
import { View, Text } from 'react-native'
import { Screen } from '../components/Screen'
import { BackHeader, Card, EtatVide, Chip, BandePuces } from '../components/ui'
import { Cascade } from '../components/mouvement'
import { SkeletonList } from '../components/Skeleton'
import { useTheme } from '../theme/theme'
import { getAnnonces, type Annonce, type TagType } from '../services/annonces'

const FILTERS: ('Toutes' | TagType)[] = ['Toutes', 'Liturgie', 'Formation', 'Prière', 'Événement']


function formatDate(iso: string) {
  return new Date(iso + 'T12:00:00').toLocaleDateString('fr-FR', { day: 'numeric', month: 'long' })
}

export function AnnoncesScreen() {
  const { d, t } = useTheme()
  const [annonces, setAnnonces] = useState<Annonce[]>([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState<'Toutes' | TagType>('Toutes')

  useEffect(() => {
    getAnnonces().then(setAnnonces).catch(() => setAnnonces([])).finally(() => setLoading(false))
  }, [])

  const visible = annonces.filter((a) => {
    if (filter === 'Toutes') return true
    return a.tag === filter
  })

  return (
    <Screen entete={<BackHeader title="Annonces" />}>
      {annonces.length > 6 ? (
        <BandePuces>
          {FILTERS.map(x => <Chip key={x} label={x} active={filter === x} onPress={() => setFilter(x)} />)}
        </BandePuces>
      ) : <View style={{ height: 16 }} />}
      <Cascade style={{ paddingHorizontal: 16, gap: 12 }}>
        {loading ? <SkeletonList count={4} /> : visible.length === 0 ? (
          <EtatVide icone="megaphone" texte={annonces.length ? 'Aucune annonce ne correspond à ce filtre.' : 'Pas encore d’annonce. Elles apparaîtront ici dès leur publication.'} />
        ) : visible.map(a => (
          <Card key={a.id} style={a.epingle && { borderColor: d.accent }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
              <Text style={t.sous}>{formatDate(a.date)}</Text>
              {a.epingle && <Text style={[t.or, { marginLeft: 'auto' }]}>Important</Text>}
            </View>
            <Text style={[t.titre, { fontSize: 17, lineHeight: 23, marginTop: 4 }]}>{a.titre}</Text>
            <Text style={[t.corps, { marginTop: 6 }]}>{a.desc}</Text>
          </Card>
        ))}
      </Cascade>
    </Screen>
  )
}
