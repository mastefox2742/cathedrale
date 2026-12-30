'use client'

import { useState } from 'react'
import { Champ } from './Page'

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })
}

interface AttestationProps {
  /** Ex. « Cathédrale Sacré-Cœur de Brazzaville ». */
  emetteur: string
  /** Ex. « a suivi avec succès le parcours de catéchisme ». */
  intitule: string
  titre: string
  completedAt: string
  signataire?: string
}

/** Attestation imprimable (catéchèse, parcours de foi, formations du staff). */
export function Attestation({ emetteur, intitule, titre, completedAt, signataire = 'Le catéchiste' }: AttestationProps) {
  const [nom, setNom] = useState('')

  return (
    <div className="cadre attestation">
      <div className="no-print formulaire" style={{ maxWidth: 520 }}>
        <Champ label="Nom à écrire sur l'attestation">{id => <input id={id} value={nom} onChange={e => setNom(e.target.value)} autoComplete="name" className="saisie" />}</Champ>
        <button type="button" onClick={() => window.print()} className="bouton" disabled={!nom.trim()}>Imprimer ou enregistrer en PDF</button>
      </div>

      <div className="certificat">
        <img src="/logo.png" alt="" width={84} height={84} />
        <p><strong>{emetteur}</strong><br />Archidiocèse de Brazzaville</p>
        <h1>Attestation de réussite</h1>
        <p>Ceci certifie que</p>
        <p className="certificat-nom">{nom.trim() || '…'}</p>
        <p>{intitule}<br /><strong>{titre}</strong></p>
        <p>Achevé le {formatDate(completedAt)}</p>
        <div className="certificat-signatures"><span>{signataire}</span><span>Le curé</span></div>
      </div>
    </div>
  )
}
