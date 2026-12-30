import { useEffect, useState } from 'react'
import { useNavigation, useRoute } from '@react-navigation/native'
import { View, Text } from 'react-native'
import { Screen } from '../components/Screen'
import { BackHeader, Card, TuileIcone, EtatVide, PrimaryButton } from '../components/ui'
import { Cascade } from '../components/mouvement'
import { Icon } from '../components/Icon'
import { SkeletonList } from '../components/Skeleton'
import { useTheme } from '../theme/theme'
import { getParcoursPublies, TYPE_PARCOURS, type Parcours, type TypeParcours } from '../services/parcours'

export function ParcoursListeScreen() {
  const { d, t } = useTheme()
  const navigation = useNavigation<any>()
  const route = useRoute<any>()
  const types: TypeParcours[] = route.params?.types ?? ['decouvrir']
  const principal = TYPE_PARCOURS[types[0]]
  const [parcours, setParcours] = useState<Parcours[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    getParcoursPublies(types).then(setParcours).catch(() => setParcours([])).finally(() => setLoading(false))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [types.join(',')])

  return (
    <Screen entete={<BackHeader title={types.includes('retraite') ? 'Neuvaines et retraites' : principal.titre} />}>
      <Cascade style={{ paddingHorizontal: 16, paddingTop: 16, gap: 12 }}>
        {loading ? <SkeletonList count={3} /> : parcours.length === 0 ? (
          <EtatVide icone="solar:compass-bold" texte="Les parcours seront disponibles prochainement." />
        ) : parcours.map(p => (
          <Card key={p.id} onPress={() => navigation.navigate('ParcoursEtape', { parcours: p })} style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
            <TuileIcone emoji={p.emoji} taille={48} />
            <View style={{ flex: 1 }}>
              {p.duree && <Text style={t.sur}>{p.duree}</Text>}
              <Text style={t.titre}>{p.titre}</Text>
              <Text style={[t.sous, { marginTop: 2 }]}>{p.description}</Text>
            </View>
            <Icon name="caret-right" size={18} color={d.mutedForeground} />
          </Card>
        ))}

        {types.includes('conversion') && (
          <Card style={{ gap: 6 }}>
            <Text style={[t.titre, { fontSize: 18 }]}>Prêt à faire le premier pas ?</Text>
            <Text style={t.sous}>L'équipe de votre paroisse vous recontactera pour une première rencontre.</Text>
            <PrimaryButton label="Demander le baptême" icon="church" onPress={() => navigation.navigate('Demarches')} style={{ marginTop: 8 }} />
          </Card>
        )}
      </Cascade>
    </Screen>
  )
}
