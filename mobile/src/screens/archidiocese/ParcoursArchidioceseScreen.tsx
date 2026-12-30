import { useCallback, useEffect, useState } from 'react'
import { useFocusEffect, useNavigation, useRoute } from '@react-navigation/native'
import { LinearGradient } from 'expo-linear-gradient'
import { View, Text, ScrollView, Image } from 'react-native'
import { Entete, Card, TitreSection, EtatVide, PrimaryButton } from '../../components/ui'
import { Appui, Apparition, Cascade, Progression } from '../../components/mouvement'
import { SkeletonList } from '../../components/Skeleton'
import { DesignIcon } from '../../components/DesignIcon'
import { r, f, ombre, plein, alpha } from '../../theme/design'
import { useTheme, creerStyles } from '../../theme/theme'
import {
  getParcoursPublies, getEtapes, getProgression,
  TYPE_PARCOURS, type TypeParcours, type Parcours, type Etape,
} from '../../services/parcours'

const IMG_PARCOURS = require('../../../assets/archidiocese/parcours.jpeg')


/** Première phrase lisible du contenu (sans titres ni mise en forme). */
function extrait(contenu: string) {
  const ligne = contenu.split('\n').map(l => l.trim()).find(l => l && !l.startsWith('#')) ?? ''
  return ligne.replace(/^[>-]\s*/, '').replace(/\*\*?(.+?)\*\*?/g, '$1')
}

export function ParcoursArchidioceseScreen() {
  const { d, t } = useTheme()
  const s = useStyles()
  const navigation = useNavigation<any>()
  const route = useRoute<any>()
  const type: TypeParcours = route.params?.type ?? 'decouvrir'
  const [liste, setListe] = useState<Parcours[]>([])
  const [choisi, setChoisi] = useState(0)
  const [etapes, setEtapes] = useState<Etape[]>([])
  const [faites, setFaites] = useState<Set<string>>(new Set())
  const [chargement, setChargement] = useState(true)

  useEffect(() => {
    setChargement(true); setChoisi(0)
    getParcoursPublies([type]).then(setListe).catch(() => setListe([])).finally(() => setChargement(false))
  }, [type])

  const parcours = liste[choisi] ?? null

  useEffect(() => {
    setEtapes([])
    if (!parcours) return
    getEtapes(parcours.id).then(setEtapes).catch(() => {})
  }, [parcours?.id])

  // Rafraîchit la progression au retour d'une étape.
  useFocusEffect(useCallback(() => {
    if (parcours) getProgression(parcours.id).then(setFaites).catch(() => {})
  }, [parcours?.id]))

  const nbFaites = etapes.filter(e => faites.has(e.id)).length
  const pct = etapes.length ? Math.round((nbFaites / etapes.length) * 100) : 0
  const courante = etapes.findIndex(e => !faites.has(e.id))

  function ouvrir(index: number) {
    if (parcours) navigation.navigate('ParcoursEtape', { parcours, etapeIndex: index })
  }

  return (
    <View style={s.page}>
      <Entete
        retour titre={TYPE_PARCOURS[type].titre}
      />

      <ScrollView contentContainerStyle={{ paddingBottom: 24 }} showsVerticalScrollIndicator={false}>
        {chargement ? (
          <View style={{ padding: 16 }}><SkeletonList count={3} /></View>
        ) : !parcours ? (
          <View style={{ padding: 16 }}>
            <Card style={{ paddingVertical: 8 }}>
              <EtatVide icone="solar:compass-bold" texte={`${TYPE_PARCOURS[type].accroche} Ce parcours sera bientôt disponible.`} />
            </Card>
          </View>
        ) : (
          <>
            {/* ── Bandeau + progression ── */}
            <Apparition style={{ padding: 16 }}>
              <View style={s.hero}>
                <Image source={IMG_PARCOURS} style={[plein, { width: '100%', height: '100%', opacity: 0.4 }]} />
                <LinearGradient colors={[d.navy, alpha(d.nuit, 0.75), alpha(d.nuit, 0.2)]} start={{ x: 0, y: 1 }} end={{ x: 0, y: 0 }} style={[plein, s.heroVoile]}>
                  <Text style={s.heroTitre}>{parcours.titre}</Text>
                  {!!parcours.description && <Text style={s.heroSous} numberOfLines={2}>{parcours.description}</Text>}
                </LinearGradient>
              </View>

              <View style={[s.carte, ombre.xs, { marginTop: 12 }]}>
                <View style={[s.row, { justifyContent: 'space-between', marginBottom: 8 }]}>
                  <Text style={s.progValeur}>{nbFaites} étape{nbFaites > 1 ? 's' : ''} sur {etapes.length} terminée{nbFaites > 1 ? 's' : ''}</Text>
                </View>
                <Progression valeur={pct} piste={s.barre} remplie={s.barreRemplie} />
              </View>
            </Apparition>

            {/* ── Étapes ── */}
            <Cascade depart={1} style={{ paddingHorizontal: 16, gap: 12 }}>
              <TitreSection titre="Les étapes" />
              {etapes.length === 0 && <Text style={t.sous}>Les étapes de ce parcours arrivent bientôt.</Text>}
              {etapes.map((e, i) => {
                const fait = faites.has(e.id)
                const enCours = i === courante
                const dialogue = e.appelAction === 'parler_pretre'
                const verrou = !fait && !enCours
                return (
                  <Appui key={e.id} disabled={verrou} onPress={() => ouvrir(i)}
                    style={[s.etape, fait && [s.etapeFaite, ombre.xs], enCours && [s.etapeCourante, ombre.sm], verrou && s.etapeVerrou]}>
                    <View style={[s.pastille, fait && { backgroundColor: alpha(d.chart3, 0.15) }, enCours && { backgroundColor: d.accent }, verrou && { backgroundColor: d.muted }]}>
                      {fait ? <DesignIcon name="solar:check-read-bold" size={18} color={d.chart3} />
                        : enCours ? <DesignIcon name="solar:play-bold" size={16} color={d.navy} />
                        : <DesignIcon name={dialogue ? 'solar:chat-round-dots-bold' : 'solar:lock-bold'} size={16} color={d.mutedForeground} />}
                    </View>
                    <View style={{ flex: 1, minWidth: 0 }}>
                      <View style={[s.row, { justifyContent: 'space-between' }]}>
                        <Text style={[s.etapeNum, fait && { color: d.chart3 }, enCours && { color: d.or, fontFamily: f.extrabold }]}>
                          Étape {i + 1}{fait ? ', terminée' : ''}
                        </Text>
                      </View>
                      <Text style={t.titre}>{e.titre}</Text>
                      {enCours && !!extrait(e.contenu) && <Text style={t.sous} numberOfLines={2}>{extrait(e.contenu)}</Text>}
                      {enCours && (
                        <PrimaryButton icon="solar:play-bold" label={nbFaites === 0 ? 'Commencer' : 'Continuer'} onPress={() => ouvrir(i)} style={{ alignSelf: 'flex-start', marginTop: 12 }} />
                      )}
                    </View>
                  </Appui>
                )
              })}

              {liste.length > 1 && (
                <View style={{ gap: 8, marginTop: 4 }}>
                  <TitreSection titre="Autres parcours" />
                  {liste.map((p, i) => i === choisi ? null : (
                    <Appui key={p.id} onPress={() => setChoisi(i)} style={[s.carte, s.row, { gap: 10, padding: 12 }]}>
                      <DesignIcon name="solar:compass-bold" size={18} color={d.accent} />
                      <Text style={[t.titre, { flex: 1, marginTop: 0 }]}>{p.titre}</Text>
                      <DesignIcon name="solar:alt-arrow-right-linear" size={16} color={d.mutedForeground} />
                    </Appui>
                  ))}
                </View>
              )}
            </Cascade>
          </>
        )}

        {/* ── Appel ── */}
        <View style={{ padding: 16, marginTop: 8 }}>
          <View style={s.appel}>
            <Text style={[t.titre, { textAlign: 'center' }]}>Envie d'en parler à quelqu'un ?</Text>
            <Text style={[t.sous, { textAlign: 'center', marginTop: 4 }]}>
              Un membre de la paroisse vous rappelle.
            </Text>
            <PrimaryButton petit icon="solar:chat-round-dots-bold" label="Être rappelé" onPress={() => navigation.navigate('Demarches')} style={{ alignSelf: 'stretch', marginTop: 14 }} />
          </View>
        </View>
      </ScrollView>
    </View>
  )
}

const useStyles = creerStyles(d => ({
  page: { flex: 1, backgroundColor: d.background },
  row: { flexDirection: 'row', alignItems: 'center' },

  hero: { height: 184, borderRadius: r['2xl'], overflow: 'hidden', backgroundColor: d.nuit },
  heroVoile: { padding: 18, justifyContent: 'flex-end' },
  heroTitre: { fontFamily: f.bold, fontSize: 21, lineHeight: 27, color: d.white },
  heroSous: { fontFamily: f.regular, fontSize: 15, color: alpha(d.white, 0.8), marginTop: 2 },

  carte: { backgroundColor: d.card, borderWidth: 1, borderColor: d.border, borderRadius: r['2xl'], padding: 16 },
  progValeur: { fontFamily: f.bold, fontSize: 15, color: d.titre },
  barre: { height: 8, borderRadius: r.full, backgroundColor: d.muted, overflow: 'hidden' },
  barreRemplie: { height: '100%', borderRadius: r.full, backgroundColor: d.accent },

  etape: { flexDirection: 'row', alignItems: 'flex-start', gap: 12, padding: 14, borderRadius: r['2xl'], borderWidth: 1, backgroundColor: d.card, borderColor: d.border },
  etapeFaite: { borderColor: alpha(d.chart3, 0.4) },
  etapeCourante: { backgroundColor: d.secondary, borderWidth: 2, borderColor: d.accent },
  etapeVerrou: { backgroundColor: alpha(d.card, 0.6), borderColor: alpha(d.border, 0.6), opacity: 0.8 },
  pastille: { width: 38, height: 38, borderRadius: r.full, alignItems: 'center', justifyContent: 'center', marginTop: 2 },
  etapeNum: { fontFamily: f.bold, fontSize: 13, color: d.mutedForeground },

  appel: { backgroundColor: d.secondary, borderWidth: 1, borderColor: alpha(d.border, 0.7), borderRadius: r['2xl'], padding: 16, alignItems: 'center' },
}))
