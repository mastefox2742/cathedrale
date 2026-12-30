'use client'

import { useEffect, useState } from 'react'
import { getSuiviMesEnfants, STATUT_PRESENCE_LABELS, type SuiviEnfantParent } from '../services/suiviEnfants'
import { exporterMesDonnees, supprimerMonCompte } from '../services/archidiocese'
import { Champ, Jauge, Message } from './Page'

/** Suivi de la catéchèse des enfants (vue parent). */
export function MesEnfants({ userId }: { userId: string }) {
  const [enfants, setEnfants] = useState<SuiviEnfantParent[]>([])
  useEffect(() => { getSuiviMesEnfants(userId).then(setEnfants).catch(() => setEnfants([])) }, [userId])

  if (enfants.length === 0) return null
  return (
    <section>
      <h2>Mes enfants</h2>
      <div className="fiches">
        {enfants.map(e => {
          const valides = e.modules.filter(m => m.valide).length
          const presents = e.presences.filter(p => p.statut === 'present').length
          return (
            <article key={e.id} className="fiche">
              <h3>{e.prenom} {e.nom}</h3>
              {e.cours ? (
                <>
                  <p>{e.cours.titre}</p>
                  <Jauge part={e.modules.length ? (valides / e.modules.length) * 100 : 0} texte={`${valides} modules validés sur ${e.modules.length}`} />
                  <details className="pliant">
                    <summary>Les modules</summary>
                    <ol>{e.modules.map(m => <li key={m.id}>{m.ordre}. {m.titre}{m.valide && <strong> : validé</strong>}</li>)}</ol>
                  </details>
                </>
              ) : <p>Pas encore inscrit à la catéchèse.</p>}
              {e.presences.length > 0 && (
                <details className="pliant">
                  <summary>Présent à {presents} séances sur {e.presences.length}</summary>
                  <ul>{e.presences.map((p, i) => <li key={i}>{p.date ? new Date(p.date + 'T12:00:00').toLocaleDateString('fr-FR') : ''} {p.objectifs} : <strong>{STATUT_PRESENCE_LABELS[p.statut]}</strong></li>)}</ul>
                </details>
              )}
            </article>
          )
        })}
      </div>
    </section>
  )
}

/** Droits sur les données personnelles : export et suppression du compte. */
export function MesDonnees() {
  const [confirmer, setConfirmer] = useState(false)
  const [texteConfirmation, setTexteConfirmation] = useState('')
  const [enCours, setEnCours] = useState(false)
  const [erreur, setErreur] = useState<string | null>(null)

  async function exporter() {
    setErreur(null)
    try {
      const donnees = await exporterMesDonnees()
      const url = URL.createObjectURL(new Blob([JSON.stringify(donnees, null, 2)], { type: 'application/json' }))
      const a = document.createElement('a')
      a.href = url
      a.download = `mes-donnees-${new Date().toISOString().slice(0, 10)}.json`
      a.click()
      URL.revokeObjectURL(url)
    } catch { setErreur("L'export a échoué. Merci de réessayer.") }
  }

  async function supprimer() {
    setEnCours(true)
    setErreur(null)
    try {
      await supprimerMonCompte()
      window.location.assign('/')
    } catch {
      setErreur('La suppression a échoué. Merci de contacter le secrétariat.')
      setEnCours(false)
    }
  }

  return (
    <details className="pliant">
      <summary>Mes données personnelles</summary>
      <div className="formulaire">
        <div><button type="button" onClick={exporter} className="bouton clair">Télécharger mes données</button></div>
        {!confirmer ? (
          <div><button type="button" onClick={() => setConfirmer(true)} className="lien-bouton danger">Supprimer mon compte</button></div>
        ) : (
          <>
            <p>Votre compte, votre profil, vos paroisses, vos intentions et votre progression seront supprimés définitivement. Vos dons et démarches restent enregistrés par la paroisse, sans lien avec votre compte.</p>
            <Champ label="Écrivez SUPPRIMER pour confirmer">{id => <input id={id} value={texteConfirmation} onChange={e => setTexteConfirmation(e.target.value)} autoComplete="off" className="saisie" />}</Champ>
            <div className="rangee">
              <button type="button" onClick={() => { setConfirmer(false); setTexteConfirmation('') }} className="bouton clair">Garder mon compte</button>
              <button type="button" onClick={supprimer} disabled={texteConfirmation !== 'SUPPRIMER' || enCours} className="bouton">{enCours ? 'Suppression…' : 'Supprimer définitivement'}</button>
            </div>
          </>
        )}
        {erreur && <Message erreur>{erreur}</Message>}
      </div>
    </details>
  )
}
