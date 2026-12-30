'use client'

import { useEffect, useState, type FormEvent, type ReactNode } from 'react'
import Link from 'next/link'
import { useAuth } from '../contexts/AuthContext'
import { useParoisse } from '../contexts/ParoisseContext'
import { majMonProfil, PARISH_STAFF_ROLES, ROLE_LABELS } from '../services/auth'
import { definirParoissePrincipale, quitterParoisse } from '../services/paroisses'
import { getMesParcours, getParcoursPublies, type ProgressionParcours, type Parcours } from '../services/parcours'
import { getMesDemandes, TYPE_DEMANDE_LABELS, STATUT_DEMANDE_LABELS, type DemandePastorale } from '../services/demandesPastorales'
import { getMesDons, formatXAF, STATUT_DON_LABELS, type Don } from '../services/dons'
import { getMesIntentions, type PrayerIntention } from '../services/prieres'
import { getMesTemoignages, STATUT_TEMOIGNAGE_LABELS, type Temoignage } from '../services/temoignages'
import { Champ, Message } from './Page'
import { MesDonnees, MesEnfants } from './MesEnfantsEtDonnees'
import { ReglagesNotifications } from './pwa/NotificationPrompt'
import { SecuriteCompte } from './securite/SecuriteCompte'

function fmt(iso: string) {
  return new Date(iso).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', year: 'numeric' })
}

/** Informations personnelles, paroisses, parcours de foi, formations obligatoires et historique. */
export function ProfilSections({ children }: { children?: ReactNode }) {
  const { user, profile, appartenances, refresh } = useAuth()
  const { paroisses } = useParoisse()
  const [edition, setEdition] = useState(false)
  const [nom, setNom] = useState(profile?.nom ?? '')
  const [telephone, setTelephone] = useState(profile?.telephone ?? '')
  const [parcours, setParcours] = useState<ProgressionParcours[]>([])
  const [obligatoires, setObligatoires] = useState<Parcours[]>([])
  const [demandes, setDemandes] = useState<DemandePastorale[]>([])
  const [dons, setDons] = useState<Don[]>([])
  const [intentions, setIntentions] = useState<PrayerIntention[]>([])
  const [temoignages, setTemoignages] = useState<Temoignage[]>([])
  const [notice, setNotice] = useState<string | null>(null)

  const mesRolesStaff = appartenances.filter(a => PARISH_STAFF_ROLES.includes(a.role)).map(a => a.role)

  useEffect(() => {
    if (!user) return
    getMesParcours(user.id).then(setParcours).catch(() => {})
    getMesDemandes(user.id).then(setDemandes).catch(() => {})
    getMesDons(user.id).then(setDons).catch(() => {})
    getMesIntentions(user.id).then(setIntentions).catch(() => {})
    getMesTemoignages(user.id).then(setTemoignages).catch(() => {})
  }, [user])

  useEffect(() => {
    if (mesRolesStaff.length === 0) return
    getParcoursPublies(['formation_staff'])
      .then(p => setObligatoires(p.filter(x => x.obligatoirePour.some(r => mesRolesStaff.includes(r)))))
      .catch(() => {})
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mesRolesStaff.join(',')])

  useEffect(() => { setNom(profile?.nom ?? ''); setTelephone(profile?.telephone ?? '') }, [profile])

  async function enregistrer(e: FormEvent) {
    e.preventDefault()
    try {
      await majMonProfil(nom, telephone)
      await refresh()
      setEdition(false)
      setNotice('Informations mises à jour.')
    } catch { setNotice('Une erreur est survenue.') }
  }

  async function principale(id: string) {
    try { await definirParoissePrincipale(id); await refresh() } catch { setNotice('Une erreur est survenue.') }
  }

  async function quitter(id: string) {
    try { await quitterParoisse(id); await refresh() } catch { setNotice('Une erreur est survenue.') }
  }

  if (!user) return null

  const parParoisse = new Map<string, { principale: boolean; roles: string[] }>()
  for (const a of appartenances) {
    const cur = parParoisse.get(a.parishId) ?? { principale: false, roles: [] }
    cur.principale ||= a.principale
    if (a.role !== 'membre') cur.roles.push(ROLE_LABELS[a.role])
    parParoisse.set(a.parishId, cur)
  }
  const nomParoisse = (id: string) => paroisses.find(p => p.id === id)?.nom ?? 'Paroisse'
  const faitsParId = new Map(parcours.map(p => [p.parcours.id, p]))

  const mesParcours = parcours.filter(p => p.parcours.type !== 'formation_staff')

  return (
    <>
      {notice && <Message erreur={notice.startsWith('Une erreur')}>{notice}</Message>}

      <section>
        <h2>Mes informations</h2>
        {edition ? (
          <form onSubmit={enregistrer} className="formulaire">
            <Champ label="Nom et prénom">{id => <input id={id} value={nom} onChange={e => setNom(e.target.value)} autoComplete="name" className="saisie" />}</Champ>
            <Champ label="Téléphone">{id => <input id={id} type="tel" value={telephone} onChange={e => setTelephone(e.target.value)} autoComplete="tel" className="saisie" />}</Champ>
            <div className="rangee">
              <button type="submit" className="bouton">Enregistrer</button>
              <button type="button" onClick={() => setEdition(false)} className="bouton clair">Annuler</button>
            </div>
          </form>
        ) : (
          <div className="ligne fixe">
            <span><strong>{profile?.nom || 'Nom non renseigné'}</strong><span>{profile?.telephone || 'Téléphone non renseigné'}</span></span>
            <button type="button" onClick={() => setEdition(true)} className="lien-bouton">Modifier</button>
          </div>
        )}
      </section>

      <section>
        <h2>Mes paroisses</h2>
        {[...parParoisse.entries()].map(([id, info]) => (
          <div key={id} className="ligne fixe">
            <span><strong>{nomParoisse(id)}</strong>{(info.principale || info.roles.length > 0) && <span>{[info.principale && 'Ma paroisse principale', ...info.roles].filter(Boolean).join(', ')}</span>}</span>
            {!info.principale && <button type="button" onClick={() => principale(id)} className="lien-bouton">Choisir comme principale</button>}
            {!info.principale && info.roles.length === 0 && <button type="button" onClick={() => quitter(id)} className="lien-bouton danger">Quitter</button>}
          </div>
        ))}
        <p style={{ marginTop: 14 }}><Link href="/paroisses">Rejoindre une autre paroisse</Link></p>
      </section>

      {children}

      <section>
        <h2>Mes parcours de foi</h2>
        {mesParcours.length === 0 ? <p>Aucun parcours commencé. <Link href="/decouvrir-la-foi">Découvrir la foi</Link></p> : mesParcours.map(p => (
          <div key={p.parcours.id} className="ligne fixe">
            <span><strong>{p.parcours.titre}</strong><span>{p.termineLe ? 'Terminé' : `${p.faites} étape${p.faites > 1 ? 's' : ''} sur ${p.total}`}</span></span>
            <Link href={p.termineLe ? `/parcours/${p.parcours.slug}/attestation` : `/parcours/${p.parcours.slug}`} className="lien-bouton">{p.termineLe ? 'Attestation' : 'Continuer'}</Link>
          </div>
        ))}
      </section>

      {obligatoires.length > 0 && (
        <section>
          <h2>Formations demandées par votre fonction</h2>
          {obligatoires.map(o => {
            const faite = !!faitsParId.get(o.id)?.termineLe
            return (
              <div key={o.id} className="ligne fixe">
                <span><strong>{o.titre}</strong><span>{faite ? 'Validée' : 'À suivre'}</span></span>
                <Link href={`/parcours/${o.slug}`} className="lien-bouton">{faite ? 'Revoir' : 'Commencer'}</Link>
              </div>
            )
          })}
        </section>
      )}

      <MesEnfants userId={user.id} />

      <section>
        <h2>Réglages et historique</h2>
        <div>
          {(demandes.length + dons.length + intentions.length + temoignages.length) > 0 && (
            <details className="pliant">
              <summary>Mes demandes, dons et prières</summary>
              <div>
                {demandes.map(d => <div key={d.id} className="ligne fixe"><span><strong>{TYPE_DEMANDE_LABELS[d.type]}</strong><span>Numéro {d.reference}, {STATUT_DEMANDE_LABELS[d.statut].toLowerCase()}</span></span></div>)}
                {dons.map(d => <div key={d.id} className="ligne fixe"><span><strong>Don de {formatXAF(d.montant)}</strong><span>{[d.createdAt && fmt(d.createdAt), STATUT_DON_LABELS[d.statut].toLowerCase()].filter(Boolean).join(', ')}</span></span></div>)}
                {intentions.map(i => <div key={i.id} className="ligne fixe"><span><strong>Intention de prière</strong><span>{i.contenu} ({fmt(i.created_at)})</span></span></div>)}
                {temoignages.map(t => <div key={t.id} className="ligne fixe"><span><strong>Témoignage, {STATUT_TEMOIGNAGE_LABELS[t.statut].toLowerCase()}</strong><span>{t.contenu}</span></span></div>)}
              </div>
            </details>
          )}
          <ReglagesNotifications />
          <SecuriteCompte />
          <MesDonnees />
        </div>
      </section>
    </>
  )
}
