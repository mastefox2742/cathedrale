import { useState } from 'react'
import { View, Text } from 'react-native'
import { Screen } from '../components/Screen'
import { BackHeader, Chip, PrimaryButton, Champ, Confirmation } from '../components/ui'
import { Cascade } from '../components/mouvement'
import { r, alpha } from '../theme/design'
import { useTheme, creerStyles } from '../theme/theme'
import { creerDemande, TYPE_DEMANDE_LABELS, type TypeDemande } from '../services/demandesPastorales'

const TYPES = Object.entries(TYPE_DEMANDE_LABELS) as [TypeDemande, string][]

export function DemarchesScreen() {
  const { d, t } = useTheme()
  const styles = useStyles()
  const [type, setType] = useState<TypeDemande>('info_generale')
  const [nom, setNom] = useState('')
  const [contact, setContact] = useState('')
  const [message, setMessage] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [reference, setReference] = useState('')

  const valide = nom.trim().length > 1 && contact.trim().length > 3 && message.trim().length > 5

  async function submit() {
    if (!valide) { setError('Merci de renseigner votre nom, un contact et votre message.'); return }
    setError('')
    setSubmitting(true)
    try {
      const ref = await creerDemande({ type, nom: nom.trim(), contact: contact.trim(), message: message.trim() })
      setReference(ref)
    } catch {
      setError('Une erreur est survenue. Merci de réessayer.')
    } finally {
      setSubmitting(false)
    }
  }

  if (reference) {
    return (
      <Screen entete={<BackHeader title="Faire une demande" subtitle="Demande envoyée" />}>
        <Confirmation titre="Demande envoyée" texte={`Nous avons bien reçu votre demande « ${TYPE_DEMANDE_LABELS[type]} ». Un membre de la paroisse vous recontactera au contact indiqué.`}>
          <View style={styles.reference}>
            <Text style={t.petit}>Votre référence de suivi</Text>
            <Text selectable style={[t.grand, { color: d.chart3 }]}>{reference}</Text>
          </View>
        </Confirmation>
      </Screen>
    )
  }

  return (
    <Screen entete={<BackHeader title="Faire une demande" />}>
      <Cascade style={{ paddingHorizontal: 16, paddingTop: 16, gap: 16 }}>
        <View>
          <Text style={[t.fort, { fontSize: 15, marginBottom: 8 }]}>C'est pour quoi ?</Text>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
            {TYPES.map(([cle, label]) => <Chip key={cle} label={label} active={type === cle} onPress={() => setType(cle)} />)}
          </View>
        </View>
        <Champ label="Votre nom" value={nom} onChangeText={setNom} placeholder="Nom et prénom" />
        <Champ label="Téléphone ou email" value={contact} onChangeText={setContact} placeholder="+242 06 000 00 00" />
        <Champ label="Votre message" value={message} onChangeText={setMessage} placeholder="Écrivez ici…" multiline />
        {!!error && <Text style={[t.sous, { color: d.destructive }]}>{error}</Text>}
        <PrimaryButton icon="paper-plane-tilt-fill" label="Envoyer ma demande" chargement={submitting} disabled={!valide} onPress={submit} />
        <Text style={[t.petit, { textAlign: 'center' }]}>Quelqu'un de la paroisse vous rappellera.</Text>
      </Cascade>
    </Screen>
  )
}

const useStyles = creerStyles(d => ({
  reference: { alignSelf: 'stretch', alignItems: 'center', backgroundColor: alpha(d.chart3, 0.08), borderRadius: r.xl, padding: 14, marginTop: 18 },
}))
