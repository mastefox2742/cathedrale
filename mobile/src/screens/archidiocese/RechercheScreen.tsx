import { useEffect, useMemo, useState } from 'react'
import { useNavigation } from '@react-navigation/native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { View, Text, ScrollView, TextInput, Linking } from 'react-native'
import { TuileIcone, EtatVide } from '../../components/ui'
import { Appui } from '../../components/mouvement'
import { DesignIcon } from '../../components/DesignIcon'
import { r, f, ombre, alpha } from '../../theme/design'
import { useTheme, creerStyles } from '../../theme/theme'
import type { DesignIconName } from '../../theme/design-icons'
import { getParoisses, type Paroisse } from '../../services/paroisses'
import { getVideos, compterVue, type Video } from '../../services/mediation'
import { getParcoursPublies, type Parcours } from '../../services/parcours'
import { getAnnonces, type Annonce } from '../../services/annonces'

/** Recherche globale : paroisses, vidéos, parcours et annonces. */

const normaliser = (t: string) => t.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()

interface Resultat { cle: string; icon: DesignIconName; groupe: string; titre: string; sous: string; ouvrir: () => void }

export function RechercheScreen() {
  const { d, t } = useTheme()
  const s = useStyles()
  const navigation = useNavigation<any>()
  const insets = useSafeAreaInsets()
  const [q, setQ] = useState('')
  const [paroisses, setParoisses] = useState<Paroisse[]>([])
  const [videos, setVideos] = useState<Video[]>([])
  const [parcours, setParcours] = useState<Parcours[]>([])
  const [annonces, setAnnonces] = useState<Annonce[]>([])

  useEffect(() => {
    getParoisses().then(setParoisses).catch(() => {})
    getVideos().then(setVideos).catch(() => {})
    getParcoursPublies(['decouvrir', 'conversion', 'approfondir', 'neuvaine', 'retraite']).then(setParcours).catch(() => {})
    getAnnonces().then(setAnnonces).catch(() => {})
  }, [])

  const resultats = useMemo<Resultat[]>(() => {
    const n = normaliser(q.trim())
    if (n.length < 2) return []
    const ok = (...champs: (string | null | undefined)[]) => champs.some(c => c && normaliser(c).includes(n))
    return [
      ...paroisses.filter(p => ok(p.nom, p.quartier, p.adresse, p.cure)).map(p => ({
        cle: 'p' + p.id, icon: 'solar:buildings-bold' as const, groupe: 'Paroisse', titre: p.nom, sous: [p.quartier, p.adresse].filter(Boolean).join(' · '),
        ouvrir: () => navigation.navigate('Paroisses', { id: p.id }),
      })),
      ...parcours.filter(p => ok(p.titre, p.description)).map(p => ({
        cle: 'c' + p.id, icon: 'solar:compass-bold' as const, groupe: 'Parcours', titre: p.titre, sous: p.description,
        ouvrir: () => navigation.navigate('ParcoursArchidiocese', { type: p.type }),
      })),
      ...videos.filter(v => ok(v.titre, v.theme, v.intervenant)).map(v => ({
        cle: 'v' + v.id, icon: 'solar:play-circle-bold' as const, groupe: 'Vidéo', titre: v.titre, sous: [v.theme, v.intervenant].filter(Boolean).join(' · '),
        ouvrir: () => { compterVue(v.id); Linking.openURL(v.url) },
      })),
      ...annonces.filter(a => ok(a.titre, a.desc)).map(a => ({
        cle: 'a' + (a.id ?? a.titre), icon: 'solar:bell-linear' as const, groupe: 'Annonce', titre: a.titre, sous: a.desc,
        ouvrir: () => navigation.navigate('Annonces'),
      })),
    ].slice(0, 50)
  }, [q, paroisses, parcours, videos, annonces, navigation])

  return (
    <View style={s.page}>
      <View style={[s.header, { paddingTop: insets.top + 12 }]}>
        <Appui onPress={() => navigation.goBack()} style={s.rond} accessibilityLabel="Retour">
          <DesignIcon name="solar:arrow-left-linear" size={20} color={d.titre} />
        </Appui>
        <View style={s.champ}>
          <DesignIcon name="solar:magnifer-linear" size={16} color={d.mutedForeground} />
          <TextInput value={q} onChangeText={setQ} autoFocus placeholder="Rechercher…"
            placeholderTextColor={d.mutedForeground} style={s.saisie} returnKeyType="search" />
        </View>
      </View>

      <ScrollView contentContainerStyle={{ padding: 16, gap: 10 }} keyboardShouldPersistTaps="handled">
        {q.trim().length < 2 ? (
          <EtatVide icone="solar:magnifer-linear" texte="Écrivez ce que vous cherchez : une paroisse, une vidéo, une annonce…" />
        ) : resultats.length === 0 ? (
          <EtatVide icone="solar:magnifer-linear" texte={`Aucun résultat pour « ${q.trim()} ».`} />
        ) : resultats.map(res => (
          <Appui key={res.cle} onPress={res.ouvrir} style={[s.carte, ombre.xs]}>
            <TuileIcone icone={res.icon} ton="or" />
            <View style={{ flex: 1, minWidth: 0 }}>
              <Text style={t.sur}>{res.groupe}</Text>
              <Text style={t.titre} numberOfLines={1}>{res.titre}</Text>
              {!!res.sous && <Text style={t.petit} numberOfLines={1}>{res.sous}</Text>}
            </View>
            <DesignIcon name="solar:alt-arrow-right-linear" size={16} color={d.mutedForeground} />
          </Appui>
        ))}
      </ScrollView>
    </View>
  )
}

const useStyles = creerStyles(d => ({
  page: { flex: 1, backgroundColor: d.background },
  header: {
    flexDirection: 'row', alignItems: 'center', gap: 10,
    backgroundColor: d.card, borderBottomWidth: 1, borderBottomColor: alpha(d.border, 0.7),
    paddingHorizontal: 16, paddingBottom: 12,
  },
  rond: { width: 46, height: 46, borderRadius: r.full, backgroundColor: d.secondary, alignItems: 'center', justifyContent: 'center' },
  champ: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: d.secondary, borderRadius: r.full, paddingHorizontal: 14, height: 44 },
  saisie: { flex: 1, fontFamily: f.regular, fontSize: 16, color: d.foreground, paddingVertical: 0 },
  carte: { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: d.card, borderWidth: 1, borderColor: alpha(d.border, 0.8), borderRadius: r.xl, padding: 14 },
}))
