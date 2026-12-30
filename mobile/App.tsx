import { useEffect, useState } from 'react'
import { View } from 'react-native'
import * as SplashScreen from 'expo-splash-screen'
import { SafeAreaProvider } from 'react-native-safe-area-context'
import { useFonts, Inter_400Regular, Inter_500Medium, Inter_600SemiBold, Inter_700Bold, Inter_800ExtraBold } from '@expo-google-fonts/inter'
import { RootNavigator } from './src/navigation/RootNavigator'
import { palettes } from './src/theme/design'
import { ThemeProvider } from './src/theme/theme'
import { chargerParoisseCourante, surChangementParoisse } from './src/services/paroisses'
import { reprendreNotifications, enregistrerJeton } from './src/services/notifications'
import { supabase } from './src/services/supabase'
import { VerrouApp } from './src/components/securite/VerrouApp'
import { Ouverture } from './src/components/Ouverture'

// L'écran de démarrage reste jusqu'à ce que l'animation de lancement soit affichée.
SplashScreen.preventAutoHideAsync().catch(() => {})

export default function App() {
  const [policesPretes, erreurPolices] = useFonts({ Inter_400Regular, Inter_500Medium, Inter_600SemiBold, Inter_700Bold, Inter_800ExtraBold })
  const [paroissePrete, setParoissePrete] = useState(false)

  useEffect(() => {
    chargerParoisseCourante().finally(() => {
      setParoissePrete(true)
      // Pas de demande d'autorisation au lancement : seulement si déjà accordée.
      reprendreNotifications()
    })
    // Le jeton suit la paroisse choisie et le compte connecté (ciblage des envois).
    const arretParoisse = surChangementParoisse(() => { enregistrerJeton() })
    const { data: sub } = supabase.auth.onAuthStateChange(() => { enregistrerJeton() })
    return () => { arretParoisse(); sub.subscription.unsubscribe() }
  }, [])

  // Une police introuvable ne doit pas bloquer l'application sur l'écran de démarrage.
  if ((!policesPretes && !erreurPolices) || !paroissePrete) return <View style={{ flex: 1, backgroundColor: palettes.clair.navy }} />

  return (
    <SafeAreaProvider>
      <ThemeProvider>
        <Ouverture>
          <VerrouApp>
            <RootNavigator />
          </VerrouApp>
        </Ouverture>
      </ThemeProvider>
    </SafeAreaProvider>
  )
}
