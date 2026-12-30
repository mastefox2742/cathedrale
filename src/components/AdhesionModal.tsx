'use client'

import { useEffect, useRef, useState, type FormEvent } from 'react'
import { demanderAdhesion } from '../services/adhesions'
import type { Groupe } from '../services/groupes'
import { Champ, Message, Piege } from './Page'

/** Demande pour rejoindre un groupe (prière, mouvement, jeunesse…). */
export function AdhesionModal({ groupe, onClose }: { groupe: Groupe; onClose: () => void }) {
  const fenetre = useRef<HTMLDialogElement>(null)
  const [nom, setNom] = useState('')
  const [contact, setContact] = useState('')
  const [message, setMessage] = useState('')
  const [piege, setPiege] = useState('')
  const [etat, setEtat] = useState<'form' | 'envoi' | 'ok' | 'erreur'>('form')
  const valide = nom.trim().length >= 2 && contact.trim().length >= 5

  useEffect(() => { fenetre.current?.showModal() }, [])

  async function envoyer(e: FormEvent) {
    e.preventDefault()
    if (piege || !valide || !groupe.id) return
    setEtat('envoi')
    try {
      await demanderAdhesion(groupe.id, groupe.parishId, { nom, contact, message })
      setEtat('ok')
    } catch { setEtat('erreur') }
  }

  return (
    <dialog ref={fenetre} className="fenetre" aria-labelledby="adhesion-titre" onClose={onClose}
      onClick={e => { if (e.target === e.currentTarget) fenetre.current?.close() }}>
      <h2 id="adhesion-titre" style={{ marginBottom: 18 }}>Rejoindre {groupe.titre}</h2>
      {etat === 'ok' ? (
        <div className="formulaire">
          <Message>Votre demande est envoyée. Le responsable du groupe vous recontactera.</Message>
          <button type="button" onClick={() => fenetre.current?.close()} className="bouton">Fermer</button>
        </div>
      ) : (
        <form onSubmit={envoyer} className="formulaire">
          <Champ label="Votre nom">{id => <input id={id} value={nom} onChange={e => setNom(e.target.value)} autoComplete="name" className="saisie" />}</Champ>
          <Champ label="Téléphone ou email">{id => <input id={id} value={contact} onChange={e => setContact(e.target.value)} className="saisie" />}</Champ>
          <Champ label="Un mot pour le responsable (facultatif)">{id => <textarea id={id} value={message} onChange={e => setMessage(e.target.value)} className="saisie" style={{ minHeight: 96 }} />}</Champ>
          <Piege valeur={piege} onChange={setPiege} />
          {etat === 'erreur' && <Message erreur>La demande n&apos;est pas partie. Merci de réessayer.</Message>}
          <div className="rangee">
            <button type="submit" disabled={!valide || etat === 'envoi'} className="bouton">{etat === 'envoi' ? 'Envoi…' : 'Envoyer ma demande'}</button>
            <button type="button" onClick={() => fenetre.current?.close()} className="bouton clair">Annuler</button>
          </div>
        </form>
      )}
    </dialog>
  )
}
