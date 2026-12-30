import { View, Text } from 'react-native'
import { Screen } from '../components/Screen'
import { BackHeader, Card, TitreSection, Citation } from '../components/ui'
import { Cascade } from '../components/mouvement'
import { f, alpha } from '../theme/design'
import { useTheme, creerStyles } from '../theme/theme'

const MYSTERES = {
  joyeux: { nom: 'Mystères joyeux', liste: ["L'Annonciation", 'La Visitation', 'La Nativité', 'La Présentation de Jésus au Temple', 'Le Recouvrement de Jésus au Temple'] },
  lumineux: { nom: 'Mystères lumineux', liste: ['Le Baptême de Jésus', 'Les Noces de Cana', "L'Annonce du Royaume", 'La Transfiguration', "L'Institution de l'Eucharistie"] },
  douloureux: { nom: 'Mystères douloureux', liste: ["L'Agonie au jardin des Oliviers", 'La Flagellation', "Le Couronnement d'épines", 'Le Portement de la Croix', 'La Crucifixion'] },
  glorieux: { nom: 'Mystères glorieux', liste: ['La Résurrection', "L'Ascension", 'La Pentecôte', "L'Assomption de la Vierge Marie", 'Le Couronnement de la Vierge Marie'] },
}

/** Répartition traditionnelle : lundi/samedi joyeux, mardi/vendredi douloureux, mercredi/dimanche glorieux, jeudi lumineux. */
function mysteresDuJour(jour: number) {
  if (jour === 1 || jour === 6) return MYSTERES.joyeux
  if (jour === 2 || jour === 5) return MYSTERES.douloureux
  if (jour === 4) return MYSTERES.lumineux
  return MYSTERES.glorieux
}

const ETAPES = [
  'Signe de croix et Credo',
  'Un Notre Père, trois Je vous salue Marie, un Gloire au Père',
  'Pour chaque mystère : annoncer le mystère, un Notre Père, dix Je vous salue Marie, un Gloire au Père',
  'Terminer par le Salve Regina',
]

export function ChapeletScreen() {
  const { d, t } = useTheme()
  const styles = useStyles()
  const m = mysteresDuJour(new Date().getDay())
  return (
    <Screen entete={<BackHeader title="Le chapelet du jour" subtitle={m.nom} />}>
      <Cascade style={{ paddingHorizontal: 16, paddingTop: 16, gap: 12 }}>
        <Card style={{ paddingVertical: 18 }}>
          {m.liste.map((x, i) => (
            <View key={x} style={{ flexDirection: 'row', gap: 14 }}>
              {/* Les grains, reliés comme sur un chapelet */}
              <View style={{ alignItems: 'center' }}>
                <View style={styles.grain}><Text style={styles.numero}>{i + 1}</Text></View>
                {i < m.liste.length - 1 && <View style={styles.fil} />}
              </View>
              <Text style={[t.fort, { flex: 1, paddingTop: 6, paddingBottom: i < m.liste.length - 1 ? 18 : 6 }]}>{x}</Text>
            </View>
          ))}
        </Card>

        <TitreSection titre="Comment prier le chapelet" style={{ marginTop: 12 }} />
        <Card style={{ gap: 12 }}>
          {ETAPES.map((e, i) => (
            <View key={e} style={{ flexDirection: 'row', gap: 10 }}>
              <Text style={[t.corps, { fontFamily: f.bold, color: d.or }]}>{i + 1}.</Text>
              <Text style={[t.corps, { flex: 1 }]}>{e}</Text>
            </View>
          ))}
        </Card>

        <Citation
          texte="Je vous salue Marie, pleine de grâce ; le Seigneur est avec vous. Vous êtes bénie entre toutes les femmes, et Jésus, le fruit de vos entrailles, est béni."
          source="Sainte Marie, Mère de Dieu, priez pour nous, pauvres pécheurs, maintenant et à l'heure de notre mort. Amen."
        />
      </Cascade>
    </Screen>
  )
}

const useStyles = creerStyles(d => ({
  grain: { width: 34, height: 34, borderRadius: 17, backgroundColor: d.primary, alignItems: 'center', justifyContent: 'center' },
  numero: { fontFamily: f.bold, fontSize: 16, color: d.accent },
  fil: { flex: 1, width: 2, backgroundColor: alpha(d.accent, 0.5) },
}))
