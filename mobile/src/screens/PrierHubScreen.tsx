import { useEffect, useState } from 'react'
import { useNavigation } from '@react-navigation/native'
import { LinearGradient } from 'expo-linear-gradient'
import { View, Text, Image } from 'react-native'
import { Screen } from '../components/Screen'
import { Entete, PrimaryButton, Porte, GrillePortes, type Ton } from '../components/ui'
import { Apparition } from '../components/mouvement'
import { type IconName } from '../components/Icon'
import { r, f, ombre, plein, alpha } from '../theme/design'
import { useTheme, creerStyles } from '../theme/theme'
import { getEvangileDuJour, type EvangileDuJour } from '../services/evangile'

const RUBRIQUES: { icone: IconName; ton: Ton; titre: string; sous: string; screen: string; params?: object }[] = [
  { icone: 'sparkle-fill', ton: 'bleu', titre: 'Dire le chapelet', sous: 'Les mystères du jour', screen: 'Chapelet' },
  { icone: 'hands-praying-fill', ton: 'rouge', titre: 'Demander une prière', sous: 'La communauté prie pour vous', screen: 'Intentions' },
  { icone: 'headphones-fill', ton: 'vert', titre: 'Écouter une homélie', sous: 'La parole du prêtre', screen: 'Homelies' },
  { icone: 'cross-fill', ton: 'or', titre: 'Neuvaines et retraites', sous: 'Prier plusieurs jours', screen: 'ParcoursListe', params: { types: ['neuvaine', 'retraite'] } },
]

const IMG_MESSE = require('../../assets/archidiocese/messe.jpeg')

export function PrierHubScreen() {
  const { d } = useTheme()
  const styles = useStyles()
  const navigation = useNavigation<any>()
  const [evangile, setEvangile] = useState<EvangileDuJour | null>(null)
  useEffect(() => { getEvangileDuJour().then(setEvangile).catch(() => {}) }, [])

  return (
    <Screen entete={<Entete icone="solar:heart-bold" titre="Prier" />}>
      <View style={{ paddingHorizontal: 16, paddingTop: 16 }}>
        <Apparition style={[styles.hero, ombre.sm]}>
          <Image source={IMG_MESSE} style={styles.heroImage} />
          <LinearGradient colors={[d.navy, alpha(d.nuit, 0.82), alpha(d.nuit, 0.35)]} start={{ x: 0, y: 1 }} end={{ x: 0, y: 0 }} style={styles.heroVoile}>
            <Text style={styles.heroSur}>Évangile du jour</Text>
            <Text style={styles.heroTexte} numberOfLines={3}>{evangile ? `« ${evangile.accroche} »` : 'Un moment avec la Parole de Dieu'}</Text>
            <PrimaryButton variante="or" icon="book-open" label="Lire" onPress={() => navigation.navigate('Liturgie')} style={{ alignSelf: 'flex-start', marginTop: 16 }} />
          </LinearGradient>
        </Apparition>

        <GrillePortes style={{ marginTop: 12 }}>
          {RUBRIQUES.map((x, i) => (
            <Porte key={x.titre} rang={i + 1} icone={x.icone} ton={x.ton} titre={x.titre} sous={x.sous} onPress={() => navigation.navigate(x.screen, x.params)} />
          ))}
        </GrillePortes>

      </View>
    </Screen>
  )
}

const useStyles = creerStyles((d, t) => ({
  hero: { borderRadius: r['2xl'], overflow: 'hidden', backgroundColor: d.nuit },
  heroImage: { ...plein, width: '100%', height: '100%', opacity: 0.45 },
  heroVoile: { padding: 20, minHeight: 196, justifyContent: 'flex-end' },
  heroSur: { ...t.sur, color: d.accent },
  heroTexte: { fontFamily: f.bold, fontSize: 19, lineHeight: 27, color: d.white, marginTop: 8 },
}))
