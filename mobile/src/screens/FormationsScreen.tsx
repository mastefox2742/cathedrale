import { useEffect, useState } from 'react'
import { useNavigation } from '@react-navigation/native'
import { View, Text, Alert } from 'react-native'
import { Screen } from '../components/Screen'
import { BackHeader, Card, TuileIcone, Badge, EtatVide, Chip, BandePuces, PrimaryButton } from '../components/ui'
import { Cascade } from '../components/mouvement'
import { SkeletonList } from '../components/Skeleton'
import { alpha } from '../theme/design'
import { useTheme, creerStyles } from '../theme/theme'
import { getCours, type Cours, type NiveauType } from '../services/catechisme'
import { supabase } from '../services/supabase'
import { getMesFormations, demarrerFormation, terminerFormation, type StatutFormation } from '../services/formations'

const FILTERS: { label: string; niveau: NiveauType | 'tous' }[] = [
  { label: 'Tous', niveau: 'tous' },
  { label: 'Enfants', niveau: 1 },
  { label: 'Ados', niveau: 3 },
  { label: 'Adultes', niveau: 4 },
]

export function FormationsScreen() {
  const { d, t } = useTheme()
  const styles = useStyles()
  const navigation = useNavigation<any>()
  const [filter, setFilter] = useState<NiveauType | 'tous'>('tous')
  const [cours, setCours] = useState<Cours[]>([])
  const [loading, setLoading] = useState(true)
  const [userId, setUserId] = useState<string | null>(null)
  const [progress, setProgress] = useState<Record<string, StatutFormation>>({})

  useEffect(() => {
    getCours().then(setCours).catch(() => setCours([])).finally(() => setLoading(false))
    supabase.auth.getSession().then(({ data }) => {
      const uid = data.session?.user.id ?? null
      setUserId(uid)
      if (uid) {
        getMesFormations(uid)
          .then((rows) => setProgress(Object.fromEntries(rows.map((r) => [r.cours_id, r.statut]))))
          .catch(() => {})
      }
    })
  }, [])

  function handleCta(coursId: string | undefined) {
    if (!coursId) return
    if (!userId) {
      Alert.alert('Connexion requise', 'Connectez-vous pour suivre votre progression sur ce parcours.', [
        { text: 'Annuler', style: 'cancel' },
        { text: 'Se connecter', onPress: () => navigation.navigate('Connexion') },
      ])
      return
    }
    const statut = progress[coursId]
    if (!statut) {
      setProgress((p) => ({ ...p, [coursId]: 'en_cours' }))
      demarrerFormation(userId, coursId).catch(() => setProgress((p) => ({ ...p, [coursId]: undefined as any })))
    } else if (statut === 'en_cours') {
      setProgress((p) => ({ ...p, [coursId]: 'termine' }))
      terminerFormation(userId, coursId).catch(() => setProgress((p) => ({ ...p, [coursId]: 'en_cours' })))
    }
  }

  const visible = filter === 'tous' ? cours : cours.filter((c) => c.niveau === filter)

  return (
    <Screen entete={<BackHeader title="Le catéchisme" />}>
      <BandePuces>
        {FILTERS.map(x => <Chip key={x.label} label={x.label} active={filter === x.niveau} onPress={() => setFilter(x.niveau)} />)}
      </BandePuces>
      <Cascade style={{ paddingHorizontal: 16, gap: 12 }}>
        {loading ? <SkeletonList count={3} /> : visible.length === 0 ? (
          <EtatVide icone="graduation-cap" texte="Les cours de catéchisme seront bientôt disponibles." />
        ) : visible.map(p => {
          const statut = p.id ? progress[p.id] : undefined
          return (
            <Card key={p.id}>
              <View style={{ flexDirection: 'row', gap: 12 }}>
                <TuileIcone emoji={p.emoji} />
                <View style={{ flex: 1 }}>
                  <Text style={t.sur}>{p.tranche}</Text>
                  <Text style={[t.titre, { fontSize: 17 }]}>{p.titre}</Text>
                </View>
                {statut === 'termine' && <Badge label="Terminé" color={d.chart3} background={alpha(d.chart3, 0.12)} />}
                {statut === 'en_cours' && <Badge label="En cours" color={d.or} background={alpha(d.accent, 0.15)} />}
              </View>
              <Text style={[t.sous, { marginTop: 10 }]}>{p.description}</Text>
              <View style={styles.pied}>
                <Text style={[t.petit, { flex: 1 }]}>{p.totalModules} leçons</Text>
                {statut !== 'termine' && (
                  <PrimaryButton petit variante={statut ? 'clair' : 'plein'} label={statut === 'en_cours' ? 'Marquer terminé' : 'Commencer'} onPress={() => handleCta(p.id)} />
                )}
              </View>
            </Card>
          )
        })}
      </Cascade>
    </Screen>
  )
}

const useStyles = creerStyles(d => ({
  pied: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 14, paddingTop: 12, borderTopWidth: 1, borderTopColor: alpha(d.border, 0.6) },
}))
