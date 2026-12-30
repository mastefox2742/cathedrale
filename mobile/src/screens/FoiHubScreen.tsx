import { useNavigation } from '@react-navigation/native'
import { Screen } from '../components/Screen'
import { Entete, GrillePortes, Porte } from '../components/ui'

/** Onglet « La foi » : quatre chemins, chacun à son rythme. */
export function FoiHubScreen() {
  const navigation = useNavigation<any>()
  const parcours = (type: string) => navigation.navigate('ParcoursArchidiocese', { type })
  return (
    <Screen entete={<Entete icone="solar:compass-bold" titre="La foi" sous="Avancer pas à pas" />}>
      <GrillePortes style={{ paddingHorizontal: 16, paddingTop: 16 }}>
        <Porte rang={0} icone="solar:compass-bold" ton="or" titre="Je découvre la foi" sous="Pour commencer" onPress={() => parcours('decouvrir')} />
        <Porte rang={1} icone="solar:waterdrops-bold" ton="bleu" titre="Je veux me convertir" sous="Vers le baptême" onPress={() => parcours('conversion')} />
        <Porte rang={2} icone="solar:book-bookmark-bold" ton="vert" titre="J'approfondis ma foi" sous="Pour les baptisés" onPress={() => parcours('approfondir')} />
        <Porte rang={3} icone="graduation-cap" ton="or" titre="Le catéchisme" sous="Enfants, jeunes, adultes" onPress={() => navigation.navigate('Formations')} />
      </GrillePortes>
    </Screen>
  )
}
