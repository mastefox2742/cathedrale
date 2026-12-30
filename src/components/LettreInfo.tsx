'use client'

import { useState, type FormEvent } from 'react'
import { subscribe, unsubscribe } from '../services/abonnements'
import { Champ, Message, Piege } from './Page'

/** Inscription (et désinscription) à la lettre d'information. */
export function LettreInfo() {
  const [email, setEmail] = useState('')
  const [piege, setPiege] = useState('')
  const [etat, setEtat] = useState<'' | 'envoi' | 'inscrit' | 'retire' | 'erreur'>('')

  async function agir(retirer: boolean) {
    if (!email.trim() || piege) return
    setEtat('envoi')
    try {
      if (retirer) await unsubscribe(email.trim())
      else await subscribe({ canal: 'email', contact: email.trim(), prefs: { liturgie: false, annonces: true, meditation: false, newsletter: true } })
      setEtat(retirer ? 'retire' : 'inscrit')
    } catch { setEtat('erreur') }
  }

  if (etat === 'inscrit') return <Message>Merci, votre adresse est enregistrée.</Message>
  if (etat === 'retire') return <Message>C&apos;est fait, nous ne vous écrirons plus.</Message>
  return (
    <form className="formulaire" onSubmit={(e: FormEvent) => { e.preventDefault(); agir(false) }}>
      <Piege valeur={piege} onChange={setPiege} />
      <Champ label="Votre adresse email" aide="Elle sert seulement à vous envoyer les nouvelles de la paroisse">
        {id => <input id={id} className="saisie" type="email" required autoComplete="email" value={email} onChange={e => setEmail(e.target.value)} />}
      </Champ>
      {etat === 'erreur' && <Message erreur>L&apos;envoi n&apos;a pas marché. Vérifiez votre connexion, puis réessayez.</Message>}
      <div className="rangee">
        <button type="submit" className="bouton" disabled={etat === 'envoi'}>Recevoir la lettre</button>
        <button type="button" className="bouton clair" disabled={etat === 'envoi' || !email.trim()} onClick={() => agir(true)}>Ne plus la recevoir</button>
      </div>
    </form>
  )
}
