'use client'

import { useEffect, useState, type FormEvent } from 'react'
import {
  enregistrerDon, formatXAF, getProjetsDons, MOBILE_MONEY_CONFIG, MONTANTS_SUGGERES, TYPE_DON_LABELS,
  type TypeDon, type ProjetDon,
} from '../services/dons'
import { Champ, Choix, Jauge, Ligne, Message, Page } from '../components/Page'

type Reseau = keyof typeof MOBILE_MONEY_CONFIG

/** Un réseau n'est proposé que lorsque son vrai numéro est renseigné (services/dons.ts). */
const RESEAUX = (Object.keys(MOBILE_MONEY_CONFIG) as Reseau[]).filter(r => !/X/i.test(MOBILE_MONEY_CONFIG[r].numero))

export function DonsPage() {
  const [projets, setProjets] = useState<ProjetDon[]>([])
  useEffect(() => { getProjetsDons().then(setProjets).catch(() => {}) }, [])

  return (
    <Page etroit titre="Faire un don" intro="Votre offrande entretient la cathédrale, fait vivre les paroisses et aide les plus démunis.">
      {RESEAUX.length > 0 ? <FormDon projets={projets} /> : (
        <section>
          <h2>Donner à la paroisse</h2>
          <p>Remettez votre offrande à la quête pendant la messe, ou au secrétariat de votre paroisse. Le don par téléphone ouvrira bientôt.</p>
          <div className="lignes">
            <Ligne to="/horaires" titre="Horaires et adresse">Pour venir à la messe ou au secrétariat</Ligne>
          </div>
        </section>
      )}

      {projets.length > 0 && (
        <section>
          <h2>Les projets à soutenir</h2>
          <div className="fiches">
            {projets.map(p => (
              <article key={p.id} className="fiche">
                <h3>{p.titre}</h3>
                <p>{p.description}</p>
                <Jauge part={p.objectif > 0 ? (p.collecte / p.objectif) * 100 : 0} texte={`${formatXAF(p.collecte)} réunis sur ${formatXAF(p.objectif)}`} />
              </article>
            ))}
          </div>
        </section>
      )}
    </Page>
  )
}

function FormDon({ projets }: { projets: ProjetDon[] }) {
  const [typeDon, setTypeDon] = useState<TypeDon>('libre')
  const [reseau, setReseau] = useState<Reseau>(RESEAUX[0])
  const [montant, setMontant] = useState('')
  const [intention, setIntention] = useState('')
  const [projetId, setProjetId] = useState('')
  const [nom, setNom] = useState('')
  const [reference, setReference] = useState('')
  const [envoi, setEnvoi] = useState(false)
  const [erreur, setErreur] = useState('')
  const somme = Number(montant) || 0
  const cfg = MOBILE_MONEY_CONFIG[reseau]
  const types = (Object.keys(TYPE_DON_LABELS) as TypeDon[]).filter(t => t !== 'projet' || projets.length > 0)

  async function donner(e: FormEvent) {
    e.preventDefault()
    if (somme < 100) { setErreur('Choisissez un montant, à partir de 100 FCFA.'); return }
    setErreur('')
    setEnvoi(true)
    try {
      setReference(await enregistrerDon({
        montant: somme, devise: 'XAF', methode: reseau, type: typeDon,
        intention: typeDon === 'messe' ? intention.trim() || undefined : undefined,
        projetId: typeDon === 'projet' ? projetId || projets[0]?.id : undefined,
        nomDonateur: nom.trim() || undefined,
      }))
    } catch { setErreur("Votre don n'a pas été enregistré. Merci de réessayer.") }
    finally { setEnvoi(false) }
  }

  if (reference) {
    return (
      <section>
        <h2>Envoyez maintenant {formatXAF(somme)}</h2>
        <ol className="mysteres">
          <li>Ouvrez {cfg.label} sur votre téléphone et choisissez l&apos;envoi d&apos;argent.</li>
          <li>Numéro : {cfg.numero}<br />au nom de {cfg.nom}</li>
          <li>Montant : {formatXAF(somme)}</li>
          <li>Motif : {reference}</li>
        </ol>
        <Message>Votre don sera confirmé dès réception du paiement. Gardez la référence {reference}. Merci.</Message>
      </section>
    )
  }

  return (
    <form onSubmit={donner} className="formulaire">
      <div className="champ">
        <strong>Montant</strong>
        <Choix label="Montants proposés" valeur={montant} onChange={setMontant} options={MONTANTS_SUGGERES.map(m => ({ cle: String(m), texte: formatXAF(m) }))} />
      </div>
      <Champ label="Ou un autre montant, en FCFA">{id => <input id={id} type="number" inputMode="numeric" min={100} value={montant} onChange={e => setMontant(e.target.value)} className="saisie" />}</Champ>
      <div className="champ">
        <strong>Pour</strong>
        <Choix label="Destination du don" valeur={typeDon} onChange={setTypeDon} options={types.map(t => ({ cle: t, texte: TYPE_DON_LABELS[t].label }))} />
      </div>
      {typeDon === 'messe' && <Champ label="Intention de la messe">{id => <input id={id} value={intention} onChange={e => setIntention(e.target.value)} className="saisie" />}</Champ>}
      {typeDon === 'projet' && (
        <Champ label="Projet">{id => <select id={id} value={projetId || projets[0]?.id} onChange={e => setProjetId(e.target.value)} className="saisie">{projets.map(p => <option key={p.id} value={p.id}>{p.titre}</option>)}</select>}</Champ>
      )}
      {RESEAUX.length > 1 && (
        <div className="champ">
          <strong>Payer avec</strong>
          <Choix label="Moyen de paiement" valeur={reseau} onChange={setReseau} options={RESEAUX.map(r => ({ cle: r, texte: MOBILE_MONEY_CONFIG[r].label }))} />
        </div>
      )}
      <Champ label="Votre nom (facultatif)">{id => <input id={id} value={nom} onChange={e => setNom(e.target.value)} autoComplete="name" className="saisie" />}</Champ>
      {erreur && <Message erreur>{erreur}</Message>}
      <button type="submit" disabled={envoi} className="bouton">{envoi ? 'Enregistrement…' : somme >= 100 ? `Donner ${formatXAF(somme)}` : 'Donner'}</button>
    </form>
  )
}
