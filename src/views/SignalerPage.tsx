'use client'

import { useState, type FormEvent } from 'react'
import Link from 'next/link'
import { Champ, Message, Page, Piege } from '../components/Page'
import { creerSignalement } from '../services/signalements'

export function SignalerPage() {
  const [concerne, setConcerne] = useState('')
  const [description, setDescription] = useState('')
  const [reporterNom, setReporterNom] = useState('')
  const [reporterContact, setReporterContact] = useState('')
  const [societe, setSociete] = useState('') // champ honeypot — invisible pour un humain
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [envoye, setEnvoye] = useState(false)

  const valide = description.trim().length > 9

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    if (societe) return // honeypot rempli → soumission ignorée silencieusement
    if (!valide) return setError('Merci de décrire votre préoccupation (au moins quelques mots).')
    setError('')
    setLoading(true)
    try {
      await creerSignalement({
        concerne: concerne.trim() || undefined,
        description: description.trim(),
        reporterNom: reporterNom.trim() || undefined,
        reporterContact: reporterContact.trim() || undefined,
      })
      setEnvoye(true)
    } catch {
      setError("Une erreur est survenue. Merci de réessayer dans un instant.")
    } finally {
      setLoading(false)
    }
  }

  if (envoye) {
    return (
      <Page etroit titre="Merci, votre message est reçu">
        <p style={{ marginBottom: 28 }}>Il a été transmis de façon confidentielle à la personne chargée de la protection des mineurs dans la paroisse, qui va le traiter.</p>
        <Link href="/" className="bouton">Retour à l&apos;accueil</Link>
      </Page>
    )
  }

  return (
    <Page etroit titre="Signaler une inquiétude" intro="Vous êtes inquiet pour un enfant ou un jeune dans une activité de la paroisse ? Votre message est confidentiel. Vous pouvez rester anonyme.">
      <form onSubmit={handleSubmit} className="formulaire">
        <Champ label="Ce qui vous inquiète" aide="Ce que vous avez vu ou entendu, où et quand">{id => <textarea id={id} value={description} onChange={e => setDescription(e.target.value)} className="saisie" style={{ minHeight: 200 }} />}</Champ>
        <Champ label="Qui est concerné ? (facultatif)">{id => <input id={id} value={concerne} onChange={e => setConcerne(e.target.value)} className="saisie" />}</Champ>
        <Champ label="Votre nom (facultatif)" aide="Laissez vide pour rester anonyme">{id => <input id={id} value={reporterNom} onChange={e => setReporterNom(e.target.value)} className="saisie" />}</Champ>
        <Champ label="Téléphone ou email (facultatif)" aide="Si vous acceptez d'être rappelé">{id => <input id={id} value={reporterContact} onChange={e => setReporterContact(e.target.value)} className="saisie" />}</Champ>
        <Piege valeur={societe} onChange={setSociete} />
        {error && <Message erreur>{error}</Message>}
        <button type="submit" disabled={loading} className="bouton">{loading ? 'Envoi…' : 'Envoyer mon message'}</button>
        <p className="note">Il est lu seulement par la personne chargée de la protection des mineurs et l&apos;administrateur de la paroisse.</p>
      </form>
    </Page>
  )
}
