import { useState } from 'react'
import { View, Text } from 'react-native'
import { Screen } from '../components/Screen'
import { BackHeader, TuileIcone, TitreSection, PrimaryButton, Champ, Confirmation } from '../components/ui'
import { Cascade } from '../components/mouvement'
import { r, alpha } from '../theme/design'
import { useTheme, creerStyles } from '../theme/theme'
import { creerSignalement } from '../services/signalements'

export function SignalerScreen() {
  const { d, t } = useTheme()
  const styles = useStyles()
  const [concerne, setConcerne] = useState('')
  const [description, setDescription] = useState('')
  const [reporterNom, setReporterNom] = useState('')
  const [reporterContact, setReporterContact] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [envoye, setEnvoye] = useState(false)

  const valide = description.trim().length > 9

  async function submit() {
    if (!valide) { setError('Merci de décrire votre préoccupation (au moins quelques mots).'); return }
    setError('')
    setSubmitting(true)
    try {
      await creerSignalement({
        concerne: concerne.trim() || undefined,
        description: description.trim(),
        reporterNom: reporterNom.trim() || undefined,
        reporterContact: reporterContact.trim() || undefined,
      })
      setEnvoye(true)
    } catch {
      setError('Une erreur est survenue. Merci de réessayer.')
    } finally {
      setSubmitting(false)
    }
  }

  if (envoye) {
    return (
      <Screen entete={<BackHeader title="Signaler un danger" />}>
        <Confirmation titre="Signalement reçu" texte="Merci d'avoir pris le temps de signaler cette préoccupation. Elle a été transmise en toute confidentialité à la personne responsable de la sécurité dans la paroisse." />
      </Screen>
    )
  }

  return (
    <Screen entete={<BackHeader title="Signaler un danger" />}>
      <Cascade style={{ paddingHorizontal: 16, paddingTop: 16, gap: 16 }}>
        <View style={styles.note}>
          <TuileIcone icone="shield-check-fill" ton="plein" />
          <Text style={[t.sous, { flex: 1, color: d.foreground }]}>
            Une inquiétude pour la sécurité ou le bien-être d'un enfant ou d'un jeune ? Ce formulaire est
            confidentiel, lu uniquement par la personne responsable de la sécurité et l'administrateur de la paroisse.
          </Text>
        </View>
        <Champ label="Qui ou quoi est concerné ? (facultatif)" value={concerne} onChangeText={setConcerne} placeholder="Un enfant, un encadrant, une situation…" />
        <Champ label="Votre préoccupation" value={description} onChangeText={setDescription} placeholder="Décrivez ce qui vous inquiète, avec le plus de détails utiles…" multiline />
        <TitreSection titre="Vous recontacter" sous="Laissez ces champs vides pour rester anonyme." style={{ marginTop: 4 }} />
        <Champ label="Votre nom (facultatif)" value={reporterNom} onChangeText={setReporterNom} placeholder="Nom et prénom" />
        <Champ label="Téléphone ou email (facultatif)" value={reporterContact} onChangeText={setReporterContact} placeholder="+242 06 000 00 00" />
        {!!error && <Text style={[t.sous, { color: d.destructive }]}>{error}</Text>}
        <PrimaryButton icon="paper-plane-tilt-fill" label="Envoyer le signalement" chargement={submitting} disabled={!valide} onPress={submit} />
      </Cascade>
    </Screen>
  )
}

const useStyles = creerStyles(d => ({
  note: { flexDirection: 'row', gap: 12, backgroundColor: d.secondary, borderWidth: 1, borderColor: alpha(d.border, 0.7), borderRadius: r['2xl'], padding: 16 },
}))
