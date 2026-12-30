import { View, Text } from 'react-native'
import { Screen } from '../components/Screen'
import { BackHeader, Card, TitreSection, Badge } from '../components/ui'
import { Cascade } from '../components/mouvement'
import { r, f, ombre, alpha } from '../theme/design'
import { useTheme, creerStyles } from '../theme/theme'

const DIMANCHE = [
  { heure: '7 h', label: 'Première messe', desc: "Messe de l'aurore" },
  { heure: '9 h', label: 'Messe paroissiale', desc: 'Avec la chorale', highlight: true },
  { heure: '11 h', label: 'Messe des familles', desc: 'Avec les jeunes et le catéchisme' },
  { heure: '18 h', label: 'Messe du soir', desc: 'Pour finir le dimanche' },
]

const SEMAINE = [
  { label: 'Du lundi au vendredi', lieu: 'Chapelle du Saint-Sacrement', heure: '6 h 30' },
  { label: 'Mercredi et vendredi midi', lieu: 'Cathédrale Sacré-Cœur', heure: '12 h 15' },
  { label: 'Samedi soir', lieu: 'Cathédrale Sacré-Cœur', heure: '18 h 30' },
]

export function HorairesScreen() {
  const { d, t } = useTheme()
  const styles = useStyles()

  return (
    <Screen entete={<BackHeader title="Horaires des messes" subtitle="Cathédrale Sacré-Cœur" />}>
      <Cascade style={{ paddingHorizontal: 16, paddingTop: 16, gap: 12 }}>
        <TitreSection titre="Le dimanche" icone="sun" />
        {DIMANCHE.map(m => (
          <View key={m.label} style={[styles.messe, ombre.xs, m.highlight && styles.messePrincipale]}>
            <Text style={[styles.heure, m.highlight && { color: d.accent }]}>{m.heure}</Text>
            <View style={[styles.trait, m.highlight && { backgroundColor: alpha(d.white, 0.2) }]} />
            <View style={{ flex: 1 }}>
              <Text style={[t.titre, m.highlight && { color: d.white }]}>{m.label}</Text>
              <Text style={[t.petit, m.highlight && { color: alpha(d.white, 0.75) }]}>{m.desc}</Text>
            </View>
            {m.highlight && <Badge label="Principale" color={d.navy} background={d.accent} />}
          </View>
        ))}

        <TitreSection titre="En semaine" icone="calendar" style={{ marginTop: 14 }} />
        <Card style={{ paddingVertical: 4 }}>
          {SEMAINE.map((x, i) => (
            <View key={x.label} style={[styles.ligne, i > 0 && styles.separateur]}>
              <View style={{ flex: 1 }}>
                <Text style={t.titre}>{x.label}</Text>
                <Text style={t.petit}>{x.lieu}</Text>
              </View>
              <Text style={styles.heureLigne}>{x.heure}</Text>
            </View>
          ))}
        </Card>

        <TitreSection titre="Confessions" icone="heart-straight" style={{ marginTop: 14 }} />
        <Card>
          <View style={styles.confession}><Text style={[t.titre, { flex: 1 }]}>Mercredi et vendredi</Text><Text style={styles.heureLigne}>17 h – 18 h 15</Text></View>
          <View style={[styles.confession, { marginTop: 8 }]}><Text style={[t.titre, { flex: 1 }]}>Samedi</Text><Text style={styles.heureLigne}>16 h 30 – 18 h</Text></View>
          <Text style={[t.petit, { marginTop: 12 }]}>À un autre moment : demandez un rendez-vous avec un prêtre à l'accueil paroissial.</Text>
        </Card>


      </Cascade>
    </Screen>
  )
}

const useStyles = creerStyles(d => ({
  messe: { flexDirection: 'row', alignItems: 'center', gap: 14, backgroundColor: d.card, borderWidth: 1, borderColor: alpha(d.border, 0.8), borderRadius: r.xl, padding: 14 },
  messePrincipale: { backgroundColor: d.primary, borderColor: d.primary, paddingVertical: 18 },
  heure: { fontFamily: f.extrabold, fontSize: 20, color: d.titre, minWidth: 54, fontVariant: ['tabular-nums'] },
  trait: { width: 1, alignSelf: 'stretch', backgroundColor: d.border },
  ligne: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 12 },
  separateur: { borderTopWidth: 1, borderTopColor: alpha(d.border, 0.6) },
  heureLigne: { fontFamily: f.bold, fontSize: 17, color: d.titre, fontVariant: ['tabular-nums'] },
  confession: { flexDirection: 'row', alignItems: 'center', gap: 12 },
}))
