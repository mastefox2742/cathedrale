import { useEffect, useState } from 'react'
import { useNavigation } from '@react-navigation/native'
import { View, Text, Linking } from 'react-native'
import { Screen } from '../components/Screen'
import { BackHeader, Card, TuileIcone, TitreSection, LigneLien, EtatVide, Citation, PrimaryButton } from '../components/ui'
import { Cascade } from '../components/mouvement'
import { SkeletonList } from '../components/Skeleton'
import { useTheme } from '../theme/theme'
import { getCours, type Cours } from '../services/catechisme'
import { getGroupes, type Groupe } from '../services/groupes'

const NIVEAU_JEUNESSE = 3 // Confirmation — deja utilise comme "Ados"

function contactHref(contact: string) {
  return contact.includes('@') ? `mailto:${contact}` : `tel:${contact.replace(/\s/g, '')}`
}

export function JeunesseScreen() {
  const { t } = useTheme()
  const navigation = useNavigation<any>()
  const [cours, setCours] = useState<Cours[]>([])
  const [groupes, setGroupes] = useState<Groupe[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([getCours(), getGroupes()])
      .then(([c, g]) => {
        setCours(c.filter(x => x.niveau === NIVEAU_JEUNESSE))
        setGroupes(g.filter(x => x.categorie === 'jeunesse'))
      })
      .catch(() => { setCours([]); setGroupes([]) })
      .finally(() => setLoading(false))
  }, [])

  return (
    <Screen entete={<BackHeader title="Les jeunes" />}>
      <Cascade style={{ paddingHorizontal: 16, paddingTop: 16, gap: 12 }}>
        <Citation texte="« Une jeunesse capable de vivre sa foi et de servir la société. »" />

        <TitreSection titre="Formations" style={{ marginTop: 14 }} />
        {loading ? <SkeletonList count={2} /> : cours.length === 0 ? (
          <EtatVide icone="graduation-cap" texte="Aucun parcours dédié aux adolescents pour le moment." />
        ) : cours.map(c => (
          <Card key={c.id} onPress={() => navigation.navigate('Formations')} style={{ flexDirection: 'row', gap: 12 }}>
            <TuileIcone emoji={c.emoji} />
            <View style={{ flex: 1 }}>
              <Text style={t.titre}>{c.titre}</Text>
              <Text style={t.or}>{c.tranche} · {c.totalModules} leçons</Text>
              <Text style={[t.sous, { marginTop: 4 }]}>{c.description}</Text>
            </View>
          </Card>
        ))}

        <TitreSection titre="Les groupes" style={{ marginTop: 14 }} />
        {loading ? <SkeletonList count={1} /> : groupes.length === 0 ? (
          <EtatVide icone="users-three" texte="Les groupes de jeunes seront bientôt annoncés ici." />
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

        <LigneLien icone="calendar" ton="or" titre="Retraites, veillées, événements" sous="Tous les rendez-vous de la paroisse" onPress={() => navigation.navigate('Evenements')} style={{ marginTop: 8 }} />
      </Cascade>
    </Screen>
  )
}
