import { useEffect, useState } from 'react'
import { View, Text, Linking } from 'react-native'
import { Screen } from '../components/Screen'
import { BackHeader, Card, TuileIcone, EtatVide, PrimaryButton } from '../components/ui'
import { Cascade } from '../components/mouvement'
import { SkeletonList } from '../components/Skeleton'
import { useTheme } from '../theme/theme'
import { getGroupes, type Groupe } from '../services/groupes'

function contactHref(contact: string) {
  return contact.includes('@') ? `mailto:${contact}` : `tel:${contact.replace(/\s/g, '')}`
}

export function GroupesScreen() {
  const { t } = useTheme()
  const [groupes, setGroupes] = useState<Groupe[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    getGroupes().then(setGroupes).catch(() => setGroupes([])).finally(() => setLoading(false))
  }, [])

  return (
    <Screen entete={<BackHeader title="Groupes de la paroisse" />}>
      <Cascade style={{ paddingHorizontal: 16, paddingTop: 16, gap: 12 }}>
        {loading ? <SkeletonList count={4} /> : groupes.length === 0 ? (
          <EtatVide icone="users-three" texte="Les groupes de votre paroisse seront bientôt annoncés ici." />
        ) : groupes.map(g => (
          <Card key={g.id} style={{ flexDirection: 'row', gap: 12 }}>
            <TuileIcone emoji={g.icon} />
            <View style={{ flex: 1 }}>
              <Text style={t.titre}>{g.titre}</Text>
              <Text style={[t.sous, { marginTop: 2 }]}>{g.description}</Text>
              {g.responsable && <Text style={[t.petit, { marginTop: 6 }]}>Responsable : {g.responsable}</Text>}
              {g.horaire && <Text style={[t.or, { marginTop: 6 }]}>{g.horaire}</Text>}
              {g.contact && <PrimaryButton petit variante="clair" icon="phone" label="Contacter le responsable" onPress={() => Linking.openURL(contactHref(g.contact!))} style={{ alignSelf: 'flex-start', marginTop: 12 }} />}
            </View>
          </Card>
        ))}
      </Cascade>
    </Screen>
  )
}
