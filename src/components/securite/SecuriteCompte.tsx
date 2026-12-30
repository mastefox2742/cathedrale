'use client'

import { useEffect, useState } from 'react'
import { Message } from '../Page'
import { supabase } from '../../services/supabase'
import { DoubleAuthentification } from './DoubleAuthentification'

/** Espace membre : activer ou retirer la double authentification (facultative pour les fidèles). */
export function SecuriteCompte() {
  const [facteur, setFacteur] = useState<string | null | undefined>(undefined)
  const [activation, setActivation] = useState(false)
  const [message, setMessage] = useState<string | null>(null)

  async function charger() {
    const { data } = await supabase.auth.mfa.listFactors()
    setFacteur(data?.totp.find(f => f.status === 'verified')?.id ?? null)
  }
  useEffect(() => { charger() }, [])

  async function retirer() {
    if (!facteur || !confirm('Retirer la double authentification de votre compte ?')) return
    const { error } = await supabase.auth.mfa.unenroll({ factorId: facteur })
    setMessage(error ? 'Pour la retirer, reconnectez-vous en saisissant votre code, puis réessayez.' : 'Double authentification retirée.')
    charger()
  }

  if (facteur === undefined) return null
  return (
    <details className="pliant">
      <summary>Sécurité du compte</summary>
      <div className="formulaire">
        {activation ? (
          <DoubleAuthentification texteBouton="Activer" onSucces={() => { setActivation(false); setMessage('Code de connexion activé : il vous sera demandé à chaque connexion.'); charger() }} />
        ) : (
          <>
            <p>{facteur ? 'Un code de votre application vous est demandé à chaque connexion.' : "Vous pouvez demander un code en plus du mot de passe. Votre compte reste protégé même si quelqu'un découvre votre mot de passe."}</p>
            <div>{facteur
              ? <button type="button" onClick={retirer} className="lien-bouton danger">Ne plus demander de code</button>
              : <button type="button" onClick={() => setActivation(true)} className="bouton clair">Demander un code à la connexion</button>}</div>
          </>
        )}
        {message && <Message>{message}</Message>}
      </div>
    </details>
  )
}
