import { useNavigation } from '@react-navigation/native'
import { LinearGradient } from 'expo-linear-gradient'
import { View, Text, Linking, Image } from 'react-native'
import { Screen } from '../components/Screen'
import { BackHeader, Card, TuileIcone, TitreSection, LigneLien, PrimaryButton } from '../components/ui'
import { Appui, Cascade } from '../components/mouvement'
import { Icon } from '../components/Icon'
import { r, ombre, plein, alpha } from '../theme/design'
import { useTheme, creerStyles } from '../theme/theme'

const IMG_CATHEDRALE = require('../../assets/cathedrale.jpg')

export function ParoisseScreen() {
  const { d, t } = useTheme()
  const styles = useStyles()
  const navigation = useNavigation<any>()
  return (
    <Screen entete={<BackHeader title="La cathédrale" />}>
      <Cascade style={{ paddingHorizontal: 16, paddingTop: 16, gap: 12 }}>
        <View style={[styles.hero, ombre.sm]}>
          <Image source={IMG_CATHEDRALE} style={{ width: '100%', height: 200 }} accessibilityLabel="La cathédrale Sacré-Cœur" />
          <LinearGradient colors={[d.navy, alpha(d.navy, 0)]} start={{ x: 0, y: 1 }} end={{ x: 0, y: 0.2 }} style={styles.voile}>
            <Text style={[t.sur, { color: d.accent }]}>Fondée en 1887</Text>
            <Text style={[t.grand, { color: d.white }]}>Cathédrale Sacré-Cœur</Text>
          </LinearGradient>
        </View>

        <Card style={{ gap: 14 }}>
          <View style={styles.info}><Icon name="map-pin" size={18} color={d.accent} /><Text style={styles.infoTexte}>Avenue de la Paix, centre-ville, Brazzaville, République du Congo</Text></View>
          <Appui onPress={() => Linking.openURL('tel:+242060000000')} accessibilityLabel="Appeler la cathédrale" style={[styles.info, { minHeight: 44, alignItems: 'center' }]}><Icon name="phone" size={20} color={d.accent} /><Text style={[styles.infoTexte, { textDecorationLine: 'underline' }]}>+242 06 000 00 00</Text></Appui>
          <Appui onPress={() => Linking.openURL('mailto:contact@sacrecoeur-brazza.cg')} accessibilityLabel="Écrire à la cathédrale" style={[styles.info, { minHeight: 44, alignItems: 'center' }]}><Icon name="envelope-simple" size={20} color={d.accent} /><Text style={[styles.infoTexte, { textDecorationLine: 'underline' }]}>contact@sacrecoeur-brazza.cg</Text></Appui>
          <PrimaryButton label="M'y rendre" icon="map-pin" onPress={() => Linking.openURL('https://maps.google.com/?q=Cathédrale+Sacré-Coeur+Brazzaville')} />
        </Card>

        <LigneLien icone="clock" ton="or" titre="Horaires des messes" sous="Et des confessions" onPress={() => navigation.navigate('Horaires')} />

        <TitreSection titre="Horaires du secrétariat" style={{ marginTop: 14 }} />
        <Card style={{ paddingVertical: 4 }}>
          <View style={styles.ligne}><Text style={[t.titre, { flex: 1 }]}>Mardi au vendredi</Text><Text style={[t.sous, { textAlign: 'right' }]}>8 h – 12 h 30{'\n'}15 h – 18 h</Text></View>
          <View style={[styles.ligne, styles.separateur]}><Text style={[t.titre, { flex: 1 }]}>Samedi</Text><Text style={t.sous}>8 h 30 – 12 h</Text></View>
          <View style={[styles.ligne, styles.separateur]}><Text style={[t.titre, { flex: 1 }]}>Lundi et dimanche</Text><Text style={[t.sous, { color: d.destructive }]}>Fermé</Text></View>
        </Card>

        <TitreSection titre="Les chapelles" style={{ marginTop: 14 }} />
        <Card style={{ paddingVertical: 4 }}>
          <View style={styles.ligne}><View style={{ flex: 1 }}><Text style={t.titre}>Notre-Dame des Victoires</Text><Text style={t.petit}>Messe le dimanche à 8 h</Text></View></View>
          <View style={[styles.ligne, styles.separateur]}><View style={{ flex: 1 }}><Text style={t.titre}>Saint Joseph Artisan</Text><Text style={t.petit}>Messe le samedi à 18 h</Text></View></View>
        </Card>

        <TitreSection titre="Le prêtre" style={{ marginTop: 14 }} />
        <Card style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
          <TuileIcone icone="users-four" />
          <View style={{ flex: 1 }}>
            <Text style={t.titre}>Abbé Pierre N.</Text>
            <Text style={t.petit}>Curé. Rendez-vous le jeudi matin</Text>
          </View>
        </Card>

      </Cascade>
    </Screen>
  )
}

const useStyles = creerStyles((d, t) => ({
  hero: { borderRadius: r['2xl'], overflow: 'hidden', backgroundColor: d.nuit },
  voile: { ...plein, padding: 18, justifyContent: 'flex-end' },
  info: { flexDirection: 'row', alignItems: 'flex-start', gap: 12 },
  infoTexte: { ...t.corps, flex: 1, marginTop: -2 },
  ligne: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 12 },
  separateur: { borderTopWidth: 1, borderTopColor: alpha(d.border, 0.6) },
}))
