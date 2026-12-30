import { useEffect, useState } from 'react'
import { Text, TextInput, Pressable, ActivityIndicator, Linking } from 'react-native'
import { supabase } from '../../services/supabase'
import { r, f } from '../../theme/design'
import { useTheme, creerStyles } from '../../theme/theme'
import { Card, PrimaryButton, TuileIcone } from '../ui'
import { Apparition } from '../mouvement'

/**
 * Code de double authentification (TOTP) : demandé après le mot de passe
 * quand le compte en est équipé, et obligatoire pour l'espace staff.
 * L'enrôlement (QR code) se fait sur le site : Espace membre › Sécurité du compte.
 */
export function CodeMfa({ onSucces, onAnnuler, obligatoire = false }: { onSucces: () => void; onAnnuler?: () => void; obligatoire?: boolean }) {
  const { d, t } = useTheme()
  const s = useStyles()
  const [factorId, setFactorId] = useState<string | null | undefined>(undefined)
  const [code, setCode] = useState('')
  const [envoi, setEnvoi] = useState(false)
  const [erreur, setErreur] = useState<string | null>(null)

  useEffect(() => {
    supabase.auth.mfa.listFactors().then(({ data }) => {
      setFactorId(data?.totp.find(f => f.status === 'verified')?.id ?? null)
    })
  }, [])

  async function valider() {
    if (!factorId || !/^\d{6}$/.test(code)) { setErreur('Saisissez les 6 chiffres de votre application.'); return }
    setEnvoi(true)
    setErreur(null)
    const { error } = await supabase.auth.mfa.challengeAndVerify({ factorId, code })
    setEnvoi(false)
    if (error) { setErreur('Code incorrect ou expiré.'); setCode(''); return }
    onSucces()
  }

  if (factorId === undefined) return <ActivityIndicator color={d.titre} style={{ marginTop: 40 }} />

  if (!factorId) {
    return (
      <Apparition style={{ padding: 16 }}>
      <Card style={s.carte}>
      <TuileIcone icone="shield-check-fill" ton="plein" taille={52} />
        <Text style={t.grand}>Double authentification requise</Text>
        <Text style={t.sous}>
          {obligatoire
            ? "L'espace staff exige une double authentification. Activez-la une première fois sur le site (Espace membre › Sécurité du compte), puis revenez ici."
            : 'Aucune application d\'authentification n\'est associée à ce compte.'}
        </Text>
        <PrimaryButton label="Ouvrir le site" icon="arrow-up-right" onPress={() => Linking.openURL(`${process.env.EXPO_PUBLIC_SITE_URL ?? 'https://cathedrale.vercel.app'}/connexion`)} />
        {onAnnuler && <Pressable onPress={onAnnuler}><Text style={s.lien}>Retour</Text></Pressable>}
      </Card>
      </Apparition>
    )
  }

  return (
    <Apparition style={{ padding: 16 }}>
      <Card style={s.carte}>
      <TuileIcone icone="shield-check-fill" ton="plein" taille={52} />
      <Text style={t.grand}>Code de sécurité</Text>
      <Text style={t.sous}>Ouvrez votre application d'authentification et saisissez le code à 6 chiffres.</Text>
      <TextInput
        value={code} onChangeText={t => setCode(t.replace(/\D/g, '').slice(0, 6))}
        keyboardType="number-pad" textContentType="oneTimeCode" autoComplete="one-time-code" autoFocus
        placeholder="000000" placeholderTextColor={d.mutedForeground} style={s.champ}
      />
      {erreur && <Text style={s.erreur}>{erreur}</Text>}
      <PrimaryButton label="Valider" chargement={envoi} onPress={valider} />
      {onAnnuler && <Pressable onPress={onAnnuler}><Text style={s.lien}>Annuler</Text></Pressable>}
      </Card>
    </Apparition>
  )
}

const useStyles = creerStyles(d => ({
  carte: { gap: 14, padding: 20, borderRadius: r['2xl'] },
  champ: { fontFamily: f.bold, fontSize: 24, letterSpacing: 8, textAlign: 'center', borderWidth: 1.5, borderColor: d.border, borderRadius: r.lg, paddingVertical: 12, color: d.titre },
  erreur: { fontFamily: f.regular, fontSize: 15, color: d.destructive },
  lien: { fontFamily: f.regular, fontSize: 15, color: d.mutedForeground, textAlign: 'center', textDecorationLine: 'underline' },
}))
