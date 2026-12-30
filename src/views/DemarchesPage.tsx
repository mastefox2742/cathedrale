'use client'

import { useState, type FormEvent } from 'react'
import Link from 'next/link'
import { Champ, Choix, Message, Page, Piege } from '../components/Page'
import { useSearchParams } from '../lib/navigation'
import {
  creerDemande, suivreDemande, TYPE_DEMANDE_LABELS, STATUT_DEMANDE_LABELS, CHAMPS_DEMARCHE,
  type TypeDemande, type SuiviDemande,
} from '../services/demandesPastorales'

export function DemarchesPage() {
  const [params] = useSearchParams()
  const typeParam = params.get('type') as TypeDemande | null
  const [type, setType] = useState<TypeDemande>(typeParam && typeParam in TYPE_DEMANDE_LABELS ? typeParam : 'info_generale')
  const [nom, setNom] = useState('')
  const [contact, setContact] = useState('')
  const [message, setMessage] = useState('')
  const [societe, setSociete] = useState('') // champ honeypot — invisible pour un humain
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [reference, setReference] = useState('')
  const [details, setDetails] = useState<Record<string, string>>({})
  // Suivi d'une demande sans compte (référence + contact)
  const [suiviRef, setSuiviRef] = useState('')
  const [suiviContact, setSuiviContact] = useState('')
  const [suivi, setSuivi] = useState<SuiviDemande | null | 'introuvable'>(null)
  const [suiviEnCours, setSuiviEnCours] = useState(false)

  const champs = CHAMPS_DEMARCHE[type] ?? []

  async function rechercherSuivi(e: FormEvent) {
    e.preventDefault()
    setSuiviEnCours(true)
    try { setSuivi((await suivreDemande(suiviRef, suiviContact)) ?? 'introuvable') }
    catch { setSuivi('introuvable') }
    finally { setSuiviEnCours(false) }
  }

  const valide = nom.trim().length > 1 && contact.trim().length > 3 && message.trim().length > 5

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    if (societe) return // honeypot rempli → soumission ignorée silencieusement
    if (!valide) return setError('Il manque votre nom, un téléphone ou email, ou quelques mots sur votre demande.')
    setError('')
    setLoading(true)
    try {
      const remplis = Object.fromEntries(
        champs.map(c => [c.cle, (details[c.cle] ?? '').trim()]).filter(([, v]) => v),
      )
      const ref = await creerDemande({ type, nom: nom.trim(), contact: contact.trim(), message: message.trim(), details: remplis })
      setReference(ref)
      window.scrollTo({ top: 0 })
    } catch {
      setError("Une erreur est survenue. Merci de réessayer dans un instant.")
    } finally {
      setLoading(false)
    }
  }

  if (reference) {
    return (
      <Page etroit titre="Demande envoyée" intro={`Nous avons bien reçu votre demande : ${TYPE_DEMANDE_LABELS[type]}.`}>
        <p>Votre numéro de suivi, à garder :</p>
        <p className="reference">{reference}</p>
        <p style={{ marginBottom: 28 }}>Une personne de la paroisse vous rappellera. Avec ce numéro et votre contact, vous pouvez suivre votre demande sur la page des démarches.</p>
        <div className="rangee">
          <Link href="/" className="bouton">Retour à l&apos;accueil</Link>
          <button type="button" onClick={() => { setReference(''); setMessage(''); setDetails({}) }} className="bouton clair">Faire une autre demande</button>
        </div>
      </Page>
    )
  }

  return (
    <Page etroit titre="Faire une demande" intro="Baptême, mariage, obsèques, certificat, accompagnement. Écrivez-nous, la paroisse vous rappelle."
      enTete={<div className="rangee"><a href="#suivi" className="bouton blanc">Suivre une demande déjà faite</a></div>}>
      <form onSubmit={handleSubmit} className="formulaire">
        <div className="champ">
          <strong>Votre demande</strong>
          <Choix label="Type de demande" valeur={type} onChange={t => { setType(t); setDetails({}) }}
            options={(Object.entries(TYPE_DEMANDE_LABELS) as [TypeDemande, string][]).map(([cle, texte]) => ({ cle, texte }))} />
        </div>
        <Champ label="Votre nom">{id => <input id={id} value={nom} onChange={e => setNom(e.target.value)} autoComplete="name" className="saisie" />}</Champ>
        <Champ label="Votre téléphone ou email" aide="Pour que la paroisse puisse vous répondre">{id => <input id={id} value={contact} onChange={e => setContact(e.target.value)} className="saisie" />}</Champ>
        {champs.map(c => (
          <Champ key={c.cle} label={`${c.label} (facultatif)`}>{id => <input id={id} type={c.type ?? 'text'} value={details[c.cle] ?? ''} onChange={e => setDetails(d => ({ ...d, [c.cle]: e.target.value }))} className="saisie" />}</Champ>
        ))}
        <Champ label="Votre message" aide="Quelques mots suffisent : dates souhaitées, précisions utiles">{id => <textarea id={id} value={message} onChange={e => setMessage(e.target.value)} className="saisie" />}</Champ>
        <Piege valeur={societe} onChange={setSociete} />
        {error && <Message erreur>{error}</Message>}
        <button type="submit" disabled={loading} className="bouton">{loading ? 'Envoi…' : 'Envoyer ma demande'}</button>
        <p className="note">Vos informations servent uniquement à traiter cette demande.</p>
      </form>

      <section id="suivi">
        <h2>Suivre ma demande</h2>
        <form onSubmit={rechercherSuivi} className="formulaire">
          <Champ label="Numéro de suivi" aide="Il commence par SC-">{id => <input id={id} value={suiviRef} onChange={e => setSuiviRef(e.target.value)} required className="saisie" />}</Champ>
          <Champ label="Téléphone ou email donné dans la demande">{id => <input id={id} value={suiviContact} onChange={e => setSuiviContact(e.target.value)} required className="saisie" />}</Champ>
          <button type="submit" disabled={suiviEnCours} className="bouton clair">{suiviEnCours ? 'Recherche…' : 'Voir où en est ma demande'}</button>
          {suivi === 'introuvable' && <Message erreur>Nous ne trouvons pas de demande avec ce numéro et ce contact.</Message>}
          {suivi && suivi !== 'introuvable' && (
            <Message>{TYPE_DEMANDE_LABELS[suivi.type]} : {STATUT_DEMANDE_LABELS[suivi.statut]}. Dernière mise à jour le {new Date(suivi.updatedAt).toLocaleDateString('fr-FR')}.</Message>
          )}
        </form>
      </section>
    </Page>
  )
}
