import { LinearGradient } from 'expo-linear-gradient'
import { View, Text, Image } from 'react-native'
import { Screen } from '../components/Screen'
import { BackHeader } from '../components/ui'
import { Cascade } from '../components/mouvement'
import { Icon } from '../components/Icon'
import { r, f, ombre, plein, alpha } from '../theme/design'
import { useTheme, creerStyles } from '../theme/theme'

const IMG_CATHEDRALE = require('../../assets/cathedrale.jpg')

const HISTOIRE = [
  { annee: '1887', titre: 'Fondation de la mission', texte: "Le père Hippolyte Carrié obtient une concession de cent hectares autour d'une colline pour y installer la Mission du Saint-Esprit, d'abord placée sous le nom de Saint-Hippolyte." },
  { annee: '1892', titre: 'Première pierre', texte: "Le père Prosper Augouard pose la première pierre de l'édifice. Entre 700 000 et 800 000 briques seront fabriquées, cuites et transportées en dix-huit mois pour sa construction." },
  { annee: '1894', titre: 'Consécration de la cathédrale', texte: "La cathédrale est consacrée. Elle reste aujourd'hui considérée comme la plus ancienne cathédrale d'Afrique centrale encore conservée." },
  { annee: '1898', titre: 'La mission prend le nom de Sacré-Cœur', texte: 'Le nom Saint-Hippolyte laisse place à celui de Sacré-Cœur.' },
  { annee: '1938', titre: 'Premiers prêtres noirs ordonnés', texte: 'Ordination des tout premiers prêtres noirs du diocèse, Auguste Roch Nkounkou et Eugène Nkakou.' },
  { annee: '1955', titre: 'Érection en archidiocèse', texte: 'Le vicariat apostolique de Brazzaville devient archidiocèse le 14 septembre.' },
  { annee: '1977', titre: 'Sépulture du Cardinal Émile Biayenda', texte: 'Assassiné le 22 mars, le cardinal Émile Biayenda, premier cardinal congolais, est inhumé dans la cathédrale.' },
  { annee: '1980', titre: 'Visite du pape Jean-Paul II', texte: 'Le pape Jean-Paul II se rend à la cathédrale, moment marquant de son histoire récente.' },
]

export function HistoireScreen() {
  const { d, t } = useTheme()
  const styles = useStyles()
  return (
    <Screen entete={<BackHeader title="Notre histoire" subtitle="La cathédrale, depuis 1887" />}>
      <Cascade style={{ paddingHorizontal: 16, paddingTop: 16, gap: 16 }}>
        <View style={[styles.hero, ombre.sm]}>
          <Image source={IMG_CATHEDRALE} style={{ width: '100%', height: 220 }} accessibilityLabel="La cathédrale Sacré-Cœur de Brazzaville" />
          <LinearGradient colors={[d.navy, alpha(d.navy, 0)]} start={{ x: 0, y: 1 }} end={{ x: 0, y: 0.25 }} style={styles.heroVoile}>
            <Text style={styles.heroTitre}>La plus ancienne cathédrale d'Afrique centrale encore conservée</Text>
          </LinearGradient>
        </View>
        <Text style={t.corps}>
          Fondée en pleine forêt équatoriale en 1887, la cathédrale Sacré-Cœur est un patrimoine
          que la paroisse porte avec fierté.
        </Text>

        <View>
          {HISTOIRE.map((h, i) => (
            <View key={h.annee} style={{ flexDirection: 'row', gap: 14 }}>
              <View style={{ alignItems: 'center', width: 12 }}>
                <View style={styles.jalon} />
                {i < HISTOIRE.length - 1 && <View style={styles.fil} />}
              </View>
              <View style={{ flex: 1, paddingBottom: 22 }}>
                <Text style={styles.annee}>{h.annee}</Text>
                <Text style={[t.titre, { fontSize: 17 }]}>{h.titre}</Text>
                <Text style={[t.sous, { marginTop: 3 }]}>{h.texte}</Text>
              </View>
            </View>
          ))}
        </View>

        <View style={styles.cardinal}>
          <Text style={[t.sur, { color: d.accent }]}>NOTRE PASTEUR · 1927-1977</Text>
          <Text style={[t.grand, { color: d.white, marginTop: 4, marginBottom: 14 }]}>Le cardinal Émile Biayenda</Text>
          <View style={styles.portrait}>
            <Icon name="user-circle" size={40} color={alpha(d.white, 0.4)} />
            <Text style={[t.petit, { color: alpha(d.white, 0.7) }]}>Photo officielle à venir</Text>
          </View>
          <Text style={styles.paragraphe}>
            Né en 1927 à Mpangala, dans la région du Pool, Émile Biayenda est ordonné prêtre en 1958.
            Devenu archevêque de Brazzaville en 1971, il est créé cardinal par le pape Paul VI le 5 mars
            1973 — le premier cardinal congolais de l'histoire.
          </Text>
          <Text style={styles.paragraphe}>
            Le 22 mars 1977, quelques jours après l'assassinat du président Marien Ngouabi, il est enlevé
            à son domicile, juste à côté de la cathédrale, puis tué dans la nuit par un groupe de
            militaires — il avait 50 ans. Sa dépouille repose à la cathédrale Sacré-Cœur de Brazzaville.
          </Text>
          <Text style={styles.paragraphe}>
            En 1995, sa cause de béatification est officiellement ouverte à la demande du pape Jean-Paul
            II. Le dossier, validé par Rome en 2015, continue d'être activement soutenu par l'Église et
            les autorités congolaises.
          </Text>
          <View style={styles.parole}>
            <Text style={styles.paroleTexte}>« Où laisserais-je ce peuple qui m'a été confié ? »</Text>
            <Text style={[t.petit, { color: alpha(d.white, 0.75), marginTop: 6 }]}>Quelques jours avant son assassinat, mars 1977</Text>
          </View>
        </View>
      </Cascade>
    </Screen>
  )
}

const useStyles = creerStyles((d, t) => ({
  hero: { borderRadius: r['2xl'], overflow: 'hidden', backgroundColor: d.nuit },
  heroVoile: { ...plein, padding: 18, justifyContent: 'flex-end' },
  heroTitre: { fontFamily: f.bold, fontSize: 18, lineHeight: 25, color: d.white },
  jalon: { width: 12, height: 12, borderRadius: 6, backgroundColor: d.accent, marginTop: 7 },
  fil: { flex: 1, width: 2, backgroundColor: alpha(d.accent, 0.35), marginVertical: 4 },
  annee: { fontFamily: f.extrabold, fontSize: 20, lineHeight: 26, color: d.or },
  cardinal: { backgroundColor: d.primary, borderRadius: r['2xl'], padding: 20 },
  portrait: { aspectRatio: 3 / 2, borderRadius: r.xl, borderWidth: 1.5, borderColor: alpha(d.white, 0.25), borderStyle: 'dashed', alignItems: 'center', justifyContent: 'center', gap: 8, marginBottom: 16 },
  paragraphe: { ...t.corps, color: alpha(d.white, 0.85), marginBottom: 12 },
  parole: { borderTopWidth: 1, borderTopColor: alpha(d.white, 0.18), paddingTop: 16, marginTop: 4 },
  paroleTexte: { fontFamily: f.semibold, fontSize: 18, lineHeight: 26, color: d.white },
}))
