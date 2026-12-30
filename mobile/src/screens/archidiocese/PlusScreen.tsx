import { useNavigation, useRoute, type RouteProp } from '@react-navigation/native'
import { View, Text, Alert, Platform } from 'react-native'
import { Screen } from '../../components/Screen'
import { Entete, BackHeader, BoutonRond, Card, TuileIcone, TitreSection, Porte, GrillePortes, type Ton, type NomIcone } from '../../components/ui'
import { Appui, Cascade } from '../../components/mouvement'
import { ChoixApparence } from '../../components/ChoixApparence'
import { DesignIcon } from '../../components/DesignIcon'
import { alpha } from '../../theme/design'
import { useTheme, creerStyles } from '../../theme/theme'
import { activerNotifications, notificationsAutorisees } from '../../services/notifications'

/**
 * Onglet « Plus » : quatre portes, et chacune ouvre la page de sa rubrique.
 * Le premier écran reste volontairement court.
 */

interface Lien { icon: string; titre: string; sous: string; aller: (nav: any) => void }

/** L'autorisation n'est demandée qu'ici, à la demande de la personne, avec une explication. */
async function proposerNotifications() {
  if (Platform.OS === 'web') { Alert.alert('Notifications', "Disponibles dans l'application installée sur le téléphone."); return }
  if (await notificationsAutorisees()) { Alert.alert('Notifications', 'Les notifications sont déjà activées. Vous pouvez les couper dans les réglages du téléphone.'); return }
  Alert.alert(
    'Recevoir les notifications ?',
    "Liturgie du jour, annonces de votre paroisse et directs de la chaîne. Rien d'autre, et vous pouvez les couper à tout moment.",
    [
      { text: 'Plus tard', style: 'cancel' },
      { text: 'Activer', onPress: async () => {
        const jeton = await activerNotifications()
        Alert.alert('Notifications', jeton ? 'Notifications activées.' : "Autorisation refusée : vous pourrez l'accorder dans les réglages du téléphone.")
      } },
    ],
  )
}

type Cle = 'paroisse' | 'communaute' | 'demarches' | 'compte'

const RUBRIQUES: { cle: Cle; titre: string; sous: string; icone: NomIcone; ton: Ton; liens: Lien[] }[] = [
  {
    cle: 'paroisse', titre: 'Ma paroisse', sous: 'Messes, annonces, agenda', icone: 'church-fill', ton: 'or',
    liens: [
      { icon: 'church', titre: 'La cathédrale', sous: 'Adresse, téléphone, secrétariat', aller: n => n.navigate('Paroisse') },
      { icon: 'map-pin', titre: 'Trouver une paroisse', sous: 'Près de chez vous', aller: n => n.navigate('Paroisses') },
      { icon: 'clock', titre: 'Horaires des messes', sous: 'Et des confessions', aller: n => n.navigate('Horaires') },
      { icon: 'megaphone', titre: 'Annonces', sous: 'Les nouvelles de la paroisse', aller: n => n.navigate('Annonces') },
      { icon: 'calendar', titre: 'Agenda', sous: 'Les prochains rendez-vous', aller: n => n.navigate('Evenements') },
      { icon: 'book-open', titre: 'Notre histoire', sous: 'La cathédrale et le cardinal Biayenda', aller: n => n.navigate('Histoire') },
    ],
  },
  {
    cle: 'communaute', titre: 'Communauté', sous: 'Groupes, jeunes, entraide', icone: 'users-three', ton: 'bleu',
    liens: [
      { icon: 'heart', titre: 'Témoignages', sous: 'Lire ou raconter une histoire', aller: n => n.navigate('Temoignages') },
      { icon: 'users-three', titre: 'Groupes de la paroisse', sous: 'Rejoindre un groupe', aller: n => n.navigate('Groupes') },
      { icon: 'sparkle-fill', titre: 'Les jeunes', sous: 'Activités et rendez-vous', aller: n => n.navigate('Jeunesse') },
      { icon: 'buildings', titre: 'Aide et entraide', sous: 'Les services de la paroisse', aller: n => n.navigate('Services') },
    ],
  },
  {
    cle: 'demarches', titre: 'Démarches', sous: 'Baptême, mariage, messe', icone: 'file-text', ton: 'vert',
    liens: [
      { icon: 'file-text', titre: 'Faire une demande', sous: 'Baptême, mariage, obsèques, messe', aller: n => n.navigate('Demarches') },
      { icon: 'shield-check', titre: 'Signaler un danger', sous: 'Pour protéger un enfant, en toute discrétion', aller: n => n.navigate('Signaler') },
    ],
  },
  {
    cle: 'compte', titre: 'Mon compte', sous: 'Connexion et réglages', icone: 'user-circle', ton: 'bleu',
    liens: [
      { icon: 'user-circle', titre: 'Mon espace', sous: 'Se connecter, voir mon compte', aller: n => n.navigate('Connexion') },
      { icon: 'bell', titre: 'Recevoir les notifications', sous: 'Être prévenu des messes et annonces', aller: () => { proposerNotifications() } },
    ],
  },
]

export function PlusScreen() {
  const navigation = useNavigation<any>()

  return (
    <Screen
      entete={<Entete icone="solar:menu-dots-bold" titre="Plus" sous="Tout le reste est ici"
        actions={<BoutonRond icone="solar:magnifer-linear" label="Rechercher" onPress={() => navigation.navigate('Recherche')} />} />}
    >
      <GrillePortes style={{ paddingHorizontal: 16, paddingTop: 16 }}>
        {RUBRIQUES.map((x, i) => (
          <Porte key={x.cle} rang={i} icone={x.icone} ton={x.ton} titre={x.titre} sous={x.sous} onPress={() => navigation.navigate('Rubrique', { cle: x.cle })} />
        ))}
      </GrillePortes>
    </Screen>
  )
}

/** Page d'une rubrique : la liste de ses services. */
export function RubriqueScreen() {
  const { d, t } = useTheme()
  const s = useStyles()
  const navigation = useNavigation<any>()
  const { params } = useRoute<RouteProp<{ Rubrique: { cle?: Cle } }, 'Rubrique'>>()
  const rubrique = RUBRIQUES.find(x => x.cle === params?.cle) ?? RUBRIQUES[0]

  return (
    <Screen entete={<BackHeader title={rubrique.titre} />}>
      <Cascade style={{ paddingHorizontal: 16, paddingTop: 16, gap: 24 }}>
        <Card style={{ padding: 0, overflow: 'hidden' }}>
          {rubrique.liens.map((l, i) => (
            <Appui key={l.titre} onPress={() => l.aller(navigation)} enfoncement={0.985}
              style={({ pressed }) => [s.ligne, i > 0 && s.separateur, pressed && { backgroundColor: d.secondary }]}>
              <TuileIcone icone={l.icon as NomIcone} ton={rubrique.ton} />
              <View style={{ flex: 1, minWidth: 0 }}>
                <Text style={t.titre}>{l.titre}</Text>
                <Text style={t.petit} numberOfLines={2}>{l.sous}</Text>
              </View>
              <DesignIcon name="solar:alt-arrow-right-linear" size={18} color={d.mutedForeground} />
            </Appui>
          ))}
        </Card>
        {rubrique.cle === 'compte' && (
          <View style={{ gap: 10 }}>
            <TitreSection titre="Apparence" />
            <ChoixApparence />
          </View>
        )}
      </Cascade>
    </Screen>
  )
}

const useStyles = creerStyles(d => ({
  ligne: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 14, paddingVertical: 15 },
  separateur: { borderTopWidth: 1, borderTopColor: alpha(d.border, 0.6) },
}))
