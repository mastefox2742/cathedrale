import * as Location from 'expo-location'
import { useRoute } from '@react-navigation/native'
import { useEffect, useState } from 'react'
import { View, Text, Alert, Linking } from 'react-native'
import { Screen } from '../components/Screen'
import { BackHeader, Card, TuileIcone, EtatVide, PrimaryButton, ChampRecherche } from '../components/ui'
import { Appui, Apparition, Cascade } from '../components/mouvement'
import { Icon } from '../components/Icon'
import { SkeletonRowList } from '../components/Skeleton'
import { alpha } from '../theme/design'
import { heureLisible } from '../lib/dates'
import { useTheme, creerStyles } from '../theme/theme'
import { getParoisses, laPlusProche, getParoisseCourante, setParoisseCourante, type Paroisse } from '../services/paroisses'

export function ParoissesScreen() {
  const { d, t } = useTheme()
  const styles = useStyles()
  const route = useRoute<any>()
  const [localisation, setLocalisation] = useState(false)
  const [distance, setDistance] = useState<{ id: string; texte: string } | null>(null)
  const [paroisses, setParoisses] = useState<Paroisse[]>([])
  const [loading, setLoading] = useState(true)
  const [recherche, setRecherche] = useState('')
  const [courante, setCourante] = useState(getParoisseCourante())
  const [ouverte, setOuverte] = useState<string | null>(route.params?.id ?? null)

  useEffect(() => {
    getParoisses().then(setParoisses).catch(() => setParoisses([])).finally(() => setLoading(false))
  }, [])

  async function choisir(id: string) {
    await setParoisseCourante(id)
    setCourante(id)
  }

  async function autourDeMoi() {
    setLocalisation(true)
    try {
      const { status } = await Location.requestForegroundPermissionsAsync()
      if (status !== 'granted') { Alert.alert('Position non autorisée', 'Cherchez votre paroisse par son nom ou son quartier.'); return }
      const pos = await Location.getCurrentPositionAsync({})
      const res = laPlusProche(paroisses, pos.coords.latitude, pos.coords.longitude)
      if (!res) { Alert.alert('Aucune paroisse trouvée', 'Cherchez votre paroisse par son nom ou son quartier.'); return }
      setRecherche('')
      setDistance({ id: res.paroisse.id, texte: `La plus proche, à ${res.km < 1 ? Math.round(res.km * 1000) + ' m' : res.km.toFixed(1).replace('.', ',') + ' km'}` })
      setOuverte(res.paroisse.id)
    } catch {
      Alert.alert('Position indisponible', 'Cherchez votre paroisse par son nom ou son quartier.')
    } finally {
      setLocalisation(false)
    }
  }

  const q = recherche.trim().toLowerCase()
  // La plus proche, ou celle choisie dans la recherche, passe en premier.
  const aMontrer = distance?.id ?? route.params?.id
  const liste = paroisses.filter(p => !q || `${p.nom} ${p.quartier ?? ''} ${p.cure ?? ''}`.toLowerCase().includes(q))
    .sort((a, b) => Number(b.id === aMontrer) - Number(a.id === aMontrer))

  return (
    <Screen entete={<BackHeader title="Trouver une paroisse" />}>
      <Cascade style={{ paddingHorizontal: 16, paddingTop: 16, gap: 12 }}>
        <PrimaryButton icon="map-pin" label="La plus proche de moi" chargement={localisation} disabled={paroisses.length === 0} onPress={autourDeMoi} />
        <ChampRecherche value={recherche} onChangeText={setRecherche} placeholder="Nom ou quartier" />

        {loading ? <SkeletonRowList count={5} /> : liste.length === 0 ? (
          <EtatVide icone="church" texte={paroisses.length ? 'Aucune paroisse ne correspond à cette recherche.' : "L'annuaire n'est pas disponible pour le moment. Vérifiez votre connexion."} />
        ) : liste.map(p => {
          const estCourante = p.id === courante
          const ouvert = ouverte === p.id
          const dimanche = p.horaires.messes?.find(m => /dimanche/i.test(m.jour))
          return (
            <Card key={p.id} style={[{ padding: 0 }, estCourante && { borderColor: d.accent }]}>
              <Appui onPress={() => setOuverte(ouvert ? null : p.id)} enfoncement={0.985} accessibilityState={{ expanded: ouvert }} style={{ flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14 }}>
                <TuileIcone icone="church" ton={estCourante ? 'plein' : 'bleu'} />
                <View style={{ flex: 1 }}>
                  <Text style={t.titre}>{p.nom}</Text>
                  {estCourante && <Text style={t.or}>Ma paroisse</Text>}
                  {distance?.id === p.id && <Text style={t.or}>{distance.texte}</Text>}
                  {p.quartier && <Text style={t.petit}>{p.quartier}</Text>}
                  {dimanche && <Text style={t.or}>Dimanche : {dimanche.horaires.map(heureLisible).join(', ')}</Text>}
                </View>
                <View style={{ transform: [{ rotate: ouvert ? '-90deg' : '90deg' }] }}><Icon name="caret-right" size={18} color={d.mutedForeground} /></View>
              </Appui>

              {ouvert && (
                <Apparition style={{ paddingHorizontal: 14, paddingBottom: 14, gap: 10 }}>
                  {p.description && <Text style={t.corps}>{p.description}</Text>}
                  {p.cure && <Text style={t.sous}>Curé : {p.cure}</Text>}
                  {p.adresse && <Text style={t.sous}>{p.adresse}</Text>}
                  {(p.horaires.messes ?? []).map(m => (
                    <View key={m.jour} style={styles.horaire}><Text style={[t.sous, { flex: 1 }]}>{m.jour}</Text><Text style={t.fort}>{m.horaires.map(heureLisible).join(', ')}</Text></View>
                  ))}
                  <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
                    {p.telephone && <PrimaryButton petit variante="clair" icon="phone" label="Appeler" onPress={() => Linking.openURL(`tel:${p.telephone!.replace(/\s/g, '')}`)} />}
                    {p.latitude != null && p.longitude != null && (
                      <PrimaryButton petit variante="clair" icon="map-pin" label="Voir le plan" onPress={() => Linking.openURL(`https://www.openstreetmap.org/?mlat=${p.latitude}&mlon=${p.longitude}#map=17/${p.latitude}/${p.longitude}`)} />
                    )}
                    {!estCourante && <PrimaryButton petit icon="check-circle" label="C'est ma paroisse" onPress={() => choisir(p.id)} />}
                  </View>
                </Apparition>
              )}
            </Card>
          )
        })}
      </Cascade>
    </Screen>
  )
}

const useStyles = creerStyles(d => ({
  horaire: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingTop: 10, borderTopWidth: 1, borderTopColor: alpha(d.border, 0.6) },
}))
