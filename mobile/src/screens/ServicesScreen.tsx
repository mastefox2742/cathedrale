import { useEffect, useState } from 'react'
import { View, Text, Linking } from 'react-native'
import { Screen } from '../components/Screen'
import { BackHeader, Card, EtatVide, TuileIcone, PrimaryButton } from '../components/ui'
import { Cascade } from '../components/mouvement'
import { SkeletonList } from '../components/Skeleton'
import { useTheme } from '../theme/theme'
import { getServicesParoissiaux, type ServiceParoissial } from '../services/servicesParoissiaux'

function contactHref(contact: string) {
  return contact.includes('@') ? `mailto:${contact}` : `tel:${contact.replace(/\s/g, '')}`
}

export function ServicesScreen() {
  const { t } = useTheme()
  const [services, setServices] = useState<ServiceParoissial[]>([])
  const [chargement, setChargement] = useState(true)

  useEffect(() => {
    getServicesParoissiaux().then(setServices).catch(() => setServices([])).finally(() => setChargement(false))
  }, [])

  return (
    <Screen entete={<BackHeader title="Aide et entraide" subtitle="Les services de la paroisse" />}>
      <Cascade style={{ paddingHorizontal: 16, paddingTop: 16, gap: 12 }}>
        {chargement ? <SkeletonList count={3} /> : services.length === 0 ? (
          <EtatVide icone="buildings" texte="Les services de votre paroisse seront bientôt présentés ici." />
        ) : services.map(x => (
          <Card key={x.id} style={{ flexDirection: 'row', gap: 12 }}>
            <TuileIcone emoji={x.emoji} />
            <View style={{ flex: 1 }}>
              <Text style={t.titre}>{x.nom}</Text>
              <Text style={[t.sous, { marginTop: 2 }]}>{x.description}</Text>
              {x.horaire && <Text style={[t.or, { marginTop: 6 }]}>{x.horaire}</Text>}
              {x.contact && <PrimaryButton petit variante="clair" icon="phone" label="Contacter" onPress={() => Linking.openURL(contactHref(x.contact!))} style={{ alignSelf: 'flex-start', marginTop: 10 }} />}
            </View>
          </Card>
        ))}
      </Cascade>
    </Screen>
  )
}
