import type { ComponentType } from 'react'
import { NavigationContainer, DarkTheme, DefaultTheme } from '@react-navigation/native'
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs'
import { createNativeStackNavigator } from '@react-navigation/native-stack'
import { useTheme } from '../theme/theme'
import { BarreOnglets } from '../components/BarreOnglets'
import { useMouvementReduit } from '../components/mouvement'

// Écrans Archidiocèse
import { AccueilArchidioceseScreen } from '../screens/archidiocese/AccueilArchidioceseScreen'
import { TvArchidioceseScreen } from '../screens/archidiocese/TvArchidioceseScreen'
import { ParcoursArchidioceseScreen } from '../screens/archidiocese/ParcoursArchidioceseScreen'
import { TemoignagesArchidioceseScreen } from '../screens/archidiocese/TemoignagesArchidioceseScreen'
import { PlusScreen, RubriqueScreen } from '../screens/archidiocese/PlusScreen'
import { RechercheScreen } from '../screens/archidiocese/RechercheScreen'

// Écrans conservés
import { AnnoncesScreen } from '../screens/AnnoncesScreen'
import { ParoisseScreen } from '../screens/ParoisseScreen'
import { HistoireScreen } from '../screens/HistoireScreen'
import { JeunesseScreen } from '../screens/JeunesseScreen'
import { PrierHubScreen } from '../screens/PrierHubScreen'
import { LiturgieScreen } from '../screens/LiturgieScreen'
import { HomeliesScreen } from '../screens/HomeliesScreen'
import { HorairesScreen } from '../screens/HorairesScreen'
import { IntentionsScreen } from '../screens/IntentionsScreen'
import { DemarchesScreen } from '../screens/DemarchesScreen'
import { FormationsScreen } from '../screens/FormationsScreen'
import { EvenementsScreen } from '../screens/EvenementsScreen'
import { GroupesScreen } from '../screens/GroupesScreen'
import { SignalerScreen } from '../screens/SignalerScreen'
import { ConnexionScreen } from '../screens/ConnexionScreen'
import { ParcoursListeScreen } from '../screens/ParcoursListeScreen'
import { ParcoursScreen } from '../screens/ParcoursScreen'
import { ParoissesScreen } from '../screens/ParoissesScreen'
import { EspaceStaffScreen } from '../screens/EspaceStaffScreen'
import { ChapeletScreen } from '../screens/ChapeletScreen'
import { ServicesScreen } from '../screens/ServicesScreen'
import { FoiHubScreen } from '../screens/FoiHubScreen'

const Tab = createBottomTabNavigator()

const screenOptions = { headerShown: false, animation: 'slide_from_right', animationDuration: 280 } as const

/** Pages ouvertes depuis n'importe quel onglet : on reste dans l'onglet, et « Retour » ramène à la page précédente. */
const PAGES: Record<string, ComponentType<any>> = {
  Rubrique: RubriqueScreen, Recherche: RechercheScreen,
  Horaires: HorairesScreen, Liturgie: LiturgieScreen, Chapelet: ChapeletScreen, Homelies: HomeliesScreen, Intentions: IntentionsScreen, Demarches: DemarchesScreen,
  ParcoursArchidiocese: ParcoursArchidioceseScreen, ParcoursListe: ParcoursListeScreen, ParcoursEtape: ParcoursScreen, Formations: FormationsScreen,
  Paroisse: ParoisseScreen, Paroisses: ParoissesScreen, Annonces: AnnoncesScreen, Evenements: EvenementsScreen, Histoire: HistoireScreen,
  Temoignages: TemoignagesArchidioceseScreen, Groupes: GroupesScreen, Jeunesse: JeunesseScreen, Services: ServicesScreen, Signaler: SignalerScreen,
  Connexion: ConnexionScreen, EspaceStaff: EspaceStaffScreen,
}

function creerOnglet(nom: string, Ecran: ComponentType<any>) {
  const Stack = createNativeStackNavigator()
  return function Onglet() {
    return (
      <Stack.Navigator screenOptions={screenOptions}>
        <Stack.Screen name={nom} component={Ecran} />
        {Object.entries(PAGES).map(([cle, Page]) => <Stack.Screen key={cle} name={cle} component={Page} />)}
      </Stack.Navigator>
    )
  }
}

const AccueilNavigator = creerOnglet('AccueilArchidiocese', AccueilArchidioceseScreen)
const PrierNavigator = creerOnglet('PrierHub', PrierHubScreen)
const TvNavigator = creerOnglet('TvArchidiocese', TvArchidioceseScreen)
const ParcoursNavigator = creerOnglet('FoiHub', FoiHubScreen)
const PlusNavigator = creerOnglet('PlusMenu', PlusScreen)

function AppTabs() {
  const reduit = useMouvementReduit()
  return (
    // Un onglet s'ouvre toujours sur sa première page : on ne retombe jamais au milieu d'une ancienne visite.
    <Tab.Navigator screenOptions={{ headerShown: false, popToTopOnBlur: true, animation: reduit === false ? 'fade' : 'none' }} tabBar={props => <BarreOnglets {...props} />}>
      <Tab.Screen name="Accueil" component={AccueilNavigator} />
      <Tab.Screen name="Prier" component={PrierNavigator} />
      <Tab.Screen name="TV" component={TvNavigator} />
      <Tab.Screen name="Parcours" component={ParcoursNavigator} />
      <Tab.Screen name="Plus" component={PlusNavigator} />
    </Tab.Navigator>
  )
}

export function RootNavigator() {
  const { d, mode } = useTheme()
  const base = mode === 'sombre' ? DarkTheme : DefaultTheme
  return (
    <NavigationContainer theme={{ ...base, colors: { ...base.colors, background: d.background, card: d.card, border: d.border, primary: d.titre, text: d.foreground } }}>
      <AppTabs />
    </NavigationContainer>
  )
}
