import { useEffect, useState } from 'react'
import { useNavigation, useRoute } from '@react-navigation/native'
import type { Session } from '@supabase/supabase-js'
import { View, Text, Alert, Linking } from 'react-native'
import { Screen } from '../components/Screen'
import { BackHeader, Card, LigneLien, EtatVide, PrimaryButton } from '../components/ui'
import { Appui, Cascade, Progression } from '../components/mouvement'
import { Icon } from '../components/Icon'
import { SkeletonList } from '../components/Skeleton'
import { r, f, alpha } from '../theme/design'
import { useTheme, creerStyles } from '../theme/theme'
import { supabase } from '../services/supabase'
import { getEtapes, getProgression, marquerEtape, type Etape, type Parcours, type QuizQuestion } from '../services/parcours'

/** Rendu texte simple : titres, citations, listes et gras (** **) retirés proprement. */
function Contenu({ texte }: { texte: string }) {
  const { t } = useTheme()
  const styles = useStyles()
  const net = (s: string) => s.replace(/\*\*(.+?)\*\*/g, '$1').replace(/\*(.+?)\*/g, '$1')
  return (
    <View style={{ gap: 8 }}>
      {texte.split('\n').filter(l => l.trim()).map((l, i) => {
        if (l.startsWith('## ')) return <Text key={i} style={[t.titre, { fontSize: 18, lineHeight: 25, marginTop: 8 }]}>{net(l.slice(3))}</Text>
        if (l.startsWith('> ')) return <Text key={i} style={styles.citation}>{net(l.slice(2))}</Text>
        if (l.startsWith('- ')) return <Text key={i} style={styles.texte}>•  {net(l.slice(2))}</Text>
        return <Text key={i} style={styles.texte}>{net(l)}</Text>
      })}
    </View>
  )
}

function Question({ q }: { q: QuizQuestion }) {
  const { d, t } = useTheme()
  const styles = useStyles()
  const [choix, setChoix] = useState<number | null>(null)
  return (
    <Card style={{ gap: 10 }}>
      <Text style={[t.titre, { fontSize: 17 }]}>{q.question}</Text>
      {q.reponses.map((rep, i) => {
        const bonne = choix !== null && i === q.bonneReponse
        const fausse = choix === i && i !== q.bonneReponse
        return (
          <Appui key={i} disabled={choix !== null} onPress={() => setChoix(i)}
            style={[styles.reponse, bonne && { borderColor: d.chart3, backgroundColor: alpha(d.chart3, 0.1) }, fausse && { borderColor: d.destructive }]}>
            <Text style={[t.corps, bonne && { color: d.chart3 }, fausse && { color: d.destructive }]}>{rep}</Text>
          </Appui>
        )
      })}
      {choix !== null && q.explication ? <Text style={t.sous}>{q.explication}</Text> : null}
    </Card>
  )
}

const ACTIONS: Record<string, string> = {
  parler_pretre: 'Parler à un prêtre', demarche: 'Faire une demande', prier: 'Demander une prière', commencer_parcours: 'Continuer avec un autre parcours',
}

export function ParcoursScreen() {
  const { d, t } = useTheme()
  const styles = useStyles()
  const route = useRoute<any>()
  const navigation = useNavigation<any>()
  const parcours: Parcours = route.params.parcours
  const [etapes, setEtapes] = useState<Etape[]>([])
  const [active, setActive] = useState(0)
  const [session, setSession] = useState<Session | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setSession(data.session))
    getEtapes(parcours.id).then(setEtapes).catch(() => setEtapes([])).finally(() => setLoading(false))
  }, [parcours.id])

  useEffect(() => {
    if (etapes.length === 0) return
    getProgression(parcours.id).then(t => {
      const demandee = route.params.etapeIndex as number | undefined
      const idx = etapes.findIndex(e => !t.has(e.id))
      setActive(demandee ?? (idx === -1 ? 0 : idx))
    }).catch(() => {})
  }, [session, etapes, parcours.id, route.params.etapeIndex])

  const etape = etapes[active]

  async function suivant() {
    if (!etape) return
    try { await marquerEtape(etape) } catch { /* réessayé à l'étape suivante */ }
    if (active + 1 < etapes.length) setActive(active + 1)
    else { Alert.alert('Bravo !', 'Vous avez terminé ce parcours.'); navigation.goBack() }
  }

  function appelAction() {
    if (!etape) return
    if (etape.appelAction === 'parler_pretre' || etape.appelAction === 'demarche') navigation.navigate('Demarches')
    else if (etape.appelAction === 'prier') navigation.navigate('Intentions')
    else if (etape.appelAction === 'commencer_parcours') navigation.navigate('ParcoursArchidiocese', { type: 'approfondir' })
  }

  return (
    <Screen entete={<BackHeader title={parcours.titre} subtitle={etapes.length ? `Étape ${active + 1} sur ${etapes.length}` : undefined} />}>
      {loading ? <View style={{ padding: 16 }}><SkeletonList count={3} /></View> : !etape ? (
        <EtatVide icone="solar:compass-bold" texte="Ce parcours ne contient pas encore d'étape." />
      ) : (
        <View style={{ paddingHorizontal: 16, paddingTop: 16, gap: 16 }}>
          <Progression valeur={((active + 1) / etapes.length) * 100} piste={styles.piste} remplie={styles.rempli} />
          <Cascade key={etape.id} style={{ gap: 16 }}>
            <Text style={t.grand}>{etape.titre}</Text>
            {etape.videoUrl && <PrimaryButton variante="or" icon="play-fill" label="Regarder la vidéo" onPress={() => Linking.openURL(etape.videoUrl!)} />}
            <Contenu texte={etape.contenu} />
            {etape.quiz.map((q, i) => <Question key={`${etape.id}-${i}`} q={q} />)}
            {etape.appelAction !== 'aucun' && (
              <LigneLien icone="hands-praying-fill" ton="or" titre={ACTIONS[etape.appelAction] ?? 'Et maintenant ?'} onPress={appelAction} />
            )}
            <PrimaryButton
              label={active + 1 < etapes.length ? 'Étape suivante' : 'Terminer'}
              icon={active + 1 < etapes.length ? 'arrow-right' : 'check-circle'}
              onPress={suivant}
            />
            {active > 0 && <PrimaryButton variante="clair" label="Étape précédente" onPress={() => setActive(active - 1)} />}
            {!session && (
              <View style={{ flexDirection: 'row', gap: 10 }}>
                <Icon name="lock" size={16} color={d.mutedForeground} />
                <Text style={[t.petit, { flex: 1 }]}>Votre avancée est gardée sur ce téléphone.</Text>
              </View>
            )}
          </Cascade>
        </View>
      )}
    </Screen>
  )
}

const useStyles = creerStyles((d, t) => ({
  texte: { ...t.corps, fontSize: 17, lineHeight: 27 },
  citation: { fontFamily: f.semibold, fontSize: 17, lineHeight: 27, color: d.titre, borderLeftWidth: 3, borderLeftColor: d.accent, paddingLeft: 14, marginVertical: 4 },
  reponse: { borderWidth: 1.5, borderColor: d.border, borderRadius: r.lg, padding: 14 },
  piste: { height: 8, borderRadius: 4, backgroundColor: d.muted },
  rempli: { height: 8, borderRadius: 4, backgroundColor: d.accent },
}))
