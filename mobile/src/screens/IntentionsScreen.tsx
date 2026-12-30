import { useCallback, useEffect, useState } from 'react'
import type { Session } from '@supabase/supabase-js'
import { useNavigation } from '@react-navigation/native'
import { View, Text, ActivityIndicator, Switch, Alert } from 'react-native'
import { Screen } from '../components/Screen'
import { BackHeader, Card, TuileIcone, TitreSection, EtatVide, PrimaryButton, Champ } from '../components/ui'
import { Appui, Cascade } from '../components/mouvement'
import { Icon } from '../components/Icon'
import { SkeletonList } from '../components/Skeleton'
import { r, alpha } from '../theme/design'
import { useTheme, creerStyles } from '../theme/theme'
import { supabase } from '../services/supabase'
import { getIntentionsPubliques, deposerIntention, prierPour, type PrayerIntention } from '../services/prieres'

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long' })
}

export function IntentionsScreen() {
  const { d, t } = useTheme()
  const styles = useStyles()
  const navigation = useNavigation<any>()
  const [session, setSession] = useState<Session | null | undefined>(undefined)
  const [contenu, setContenu] = useState('')
  const [isPublic, setIsPublic] = useState(true)
  const [estAnonyme, setEstAnonyme] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [intentions, setIntentions] = useState<PrayerIntention[]>([])
  const [dejaPrie, setDejaPrie] = useState<Set<string>>(new Set())

  async function prier(it: PrayerIntention) {
    setDejaPrie(s => new Set(s).add(it.id))
    try {
      const n = await prierPour(it.id)
      setIntentions(l => l.map(x => x.id === it.id ? { ...x, nb_prieres: n } : x))
    } catch { /* compteur indicatif */ }
  }
  const [loading, setLoading] = useState(true)

  const loadIntentions = useCallback(() => {
    setLoading(true)
    getIntentionsPubliques().then(setIntentions).catch(() => setIntentions([])).finally(() => setLoading(false))
  }, [])

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setSession(data.session))
    loadIntentions()
  }, [loadIntentions])

  async function submit() {
    if (!session) return
    if (contenu.trim().length < 3) {
      Alert.alert('Message trop court', 'Écrivez quelques mots pour votre intention.')
      return
    }
    setSubmitting(true)
    try {
      await deposerIntention(session.user.id, contenu.trim(), isPublic, estAnonyme)
      setContenu('')
      loadIntentions()
      Alert.alert('Merci', 'Votre intention a été confiée à la prière de la communauté.')
    } catch (err) {
      Alert.alert('Erreur', err instanceof Error ? err.message : 'Une erreur est survenue.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <Screen entete={<BackHeader title="Demander une prière" />}>
      <Cascade style={{ paddingHorizontal: 16, paddingTop: 16, gap: 12 }}>
        {session === undefined ? <ActivityIndicator color={d.titre} /> : session ? (
          <Card style={{ gap: 14 }}>
            <Champ label="Pour quoi voulez-vous que l'on prie ?" value={contenu} onChangeText={setContenu} placeholder="Écrivez ici…" multiline maxLength={500} />
            <View style={styles.reglage}>
              <Switch value={isPublic} onValueChange={setIsPublic} trackColor={{ true: d.accent, false: d.border }} thumbColor={d.white} accessibilityLabel="Visible sur le mur" />
              <Text style={[t.sous, { flex: 1 }]}>{isPublic ? 'Toute la communauté peut la lire' : 'Moi seul peux la lire'}</Text>
            </View>
            <View style={styles.reglage}>
              <Switch value={estAnonyme} onValueChange={setEstAnonyme} trackColor={{ true: d.accent, false: d.border }} thumbColor={d.white} accessibilityLabel="Rester anonyme" />
              <Text style={[t.sous, { flex: 1 }]}>Ne pas montrer mon nom</Text>
            </View>
            <PrimaryButton icon="paper-plane-tilt-fill" label="Envoyer ma demande" chargement={submitting} onPress={submit} />
          </Card>
        ) : (
          <View style={styles.invitation}>
            <View style={{ flexDirection: 'row', gap: 12 }}>
              <TuileIcone icone="hands-praying-fill" ton="plein" />
              <View style={{ flex: 1 }}>
                <Text style={t.titre}>Votre demande de prière</Text>
                <Text style={t.sous}>Connectez-vous pour l'écrire. La communauté priera pour vous.</Text>
              </View>
            </View>
            <PrimaryButton label="Se connecter" icon="user-circle" onPress={() => navigation.navigate('Connexion')} style={{ marginTop: 14 }} />
          </View>
        )}

        <TitreSection titre="Prier pour les autres" style={{ marginTop: 14 }} />
        {loading ? <SkeletonList count={3} /> : intentions.length === 0 ? (
          <EtatVide icone="hands-praying-fill" texte="Aucune intention partagée pour le moment. La vôtre peut être la première." />
        ) : intentions.map(it => {
          const prie = dejaPrie.has(it.id)
          return (
            <Card key={it.id}>
              <Text style={t.corps}>{it.contenu}</Text>
              <View style={styles.pied}>
                <Text style={[t.petit, { flex: 1 }]}>{formatDate(it.created_at)}</Text>
                <Appui onPress={() => prier(it)} disabled={prie} enfoncement={0.9} accessibilityState={{ selected: prie }} style={[styles.prier, prie && { backgroundColor: d.primary }]}>
                  <Icon name="hands-praying" size={16} color={prie ? d.accent : d.titre} />
                  <Text style={[t.lien, prie && { color: d.white }]}>{prie ? 'Merci' : 'Je prie'}{it.nb_prieres ? ` (${it.nb_prieres})` : ''}</Text>
                </Appui>
              </View>
            </Card>
          )
        })}
      </Cascade>
    </Screen>
  )
}

const useStyles = creerStyles(d => ({
  reglage: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  invitation: { backgroundColor: d.secondary, borderWidth: 1, borderColor: alpha(d.border, 0.7), borderRadius: r['2xl'], padding: 16 },
  pied: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 12, paddingTop: 12, borderTopWidth: 1, borderTopColor: alpha(d.border, 0.6) },
  prier: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 14, minHeight: 46, borderRadius: r.full, backgroundColor: d.secondary },
}))
