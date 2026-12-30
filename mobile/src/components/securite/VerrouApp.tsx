import { useEffect, useRef, useState, type ReactNode } from 'react'
import { AppState, View, Text, Platform } from 'react-native'
import * as LocalAuthentication from 'expo-local-authentication'
import { supabase } from '../../services/supabase'
import { useTheme, creerStyles } from '../../theme/theme'
import { PrimaryButton, TuileIcone } from '../ui'
import { Cascade } from '../mouvement'

/**
 * Verrouillage automatique : pour une personne connectée, l'application se
 * verrouille après 10 minutes en arrière-plan (et à chaque démarrage) et se
 * déverrouille par empreinte, visage ou code du téléphone. Sans verrouillage
 * configuré sur le téléphone, rien n'est imposé.
 */

const DELAI_MS = 10 * 60 * 1000

export function VerrouApp({ children }: { children: ReactNode }) {
  const { t } = useTheme()
  const s = useStyles()
  const [verrouille, setVerrouille] = useState(false)
  const quitteA = useRef<number | null>(Date.now() - DELAI_MS) // démarrage = verrouillage si connecté

  async function peutVerrouiller(): Promise<boolean> {
    if (Platform.OS === 'web') return false
    const { data } = await supabase.auth.getSession()
    if (!data.session) return false
    return (await LocalAuthentication.hasHardwareAsync()) && (await LocalAuthentication.getEnrolledLevelAsync()) !== LocalAuthentication.SecurityLevel.NONE
  }

  async function deverrouiller() {
    const r = await LocalAuthentication.authenticateAsync({
      promptMessage: "Déverrouiller l'application",
      cancelLabel: 'Annuler',
      disableDeviceFallback: false, // code du téléphone accepté
    })
    if (r.success) { setVerrouille(false); quitteA.current = null }
  }

  async function verifier() {
    const depuis = quitteA.current
    if (depuis !== null && Date.now() - depuis >= DELAI_MS && (await peutVerrouiller())) {
      setVerrouille(true)
      deverrouiller()
    } else {
      quitteA.current = null
    }
  }

  useEffect(() => {
    verifier()
    const sub = AppState.addEventListener('change', etat => {
      if (etat === 'background') quitteA.current = Date.now()
      else if (etat === 'active') verifier()
    })
    return () => sub.remove()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return (
    <>
      {children}
      {verrouille && (
        <View style={s.voile}>
          <Cascade style={{ alignItems: 'center', gap: 14, alignSelf: 'stretch' }}>
            <TuileIcone icone="mdi:cross" ton="plein" taille={72} />
            <Text style={[t.grand, { textAlign: 'center' }]}>Application verrouillée</Text>
            <Text style={[t.sous, { textAlign: 'center' }]}>Par sécurité, confirmez que c'est bien vous.</Text>
            <PrimaryButton icon="lock-key" label="Déverrouiller" onPress={deverrouiller} style={{ marginTop: 8, minWidth: 220 }} />
            <PrimaryButton petit variante="clair" label="Se déconnecter" onPress={async () => { await supabase.auth.signOut(); setVerrouille(false) }} />
          </Cascade>
        </View>
      )}
    </>
  )
}

const useStyles = creerStyles(d => ({
  voile: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, zIndex: 10, backgroundColor: d.background, justifyContent: 'center', padding: 32 },
}))
