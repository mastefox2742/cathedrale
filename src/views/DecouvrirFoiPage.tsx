'use client'

import { useEffect, useState, type FormEvent } from 'react'
import Link from 'next/link'
import { useAuth } from '../contexts/AuthContext'
import { getMesParcours, getParcoursPublies, type Parcours, type ProgressionParcours, type TypeParcours } from '../services/parcours'
import { deposerTemoignage, getTemoignagesApprouves, type Temoignage } from '../services/temoignages'
import { getEvenements, type Evenement } from '../services/evenements'
import { VideoCard } from '../components/VideoCard'
import { Champ, Chargement, Ligne, Message, Page, Piege, Vide } from '../components/Page'

const APERCU = 3

/** Tout le chemin de foi sur une page : premiers pas, devenir chrétien, aller plus loin. */
export function DecouvrirFoiPage() {
  const { user } = useAuth()
  const [parcours, setParcours] = useState<Parcours[] | null>(null)
  const [progression, setProgression] = useState<Map<string, ProgressionParcours>>(new Map())
  const [videos, setVideos] = useState<Evenement[]>([])
  const [temoignages, setTemoignages] = useState<Temoignage[]>([])
  const [tous, setTous] = useState(false)

  useEffect(() => {
    getParcoursPublies(['decouvrir', 'conversion', 'approfondir']).then(setParcours).catch(() => setParcours([]))
    getEvenements().then(evs => setVideos(evs.filter(e => ['decouvre', 'conversion', 'approfondir'].includes(e.publicCible ?? '')).slice(0, 3))).catch(() => {})
    getTemoignagesApprouves().then(setTemoignages).catch(() => {})
  }, [])

  useEffect(() => {
    if (!user) return
    getMesParcours(user.id).then(p => setProgression(new Map(p.map(x => [x.parcours.id, x])))).catch(() => {})
  }, [user])

  const liste = (type: TypeParcours) => {
    if (!parcours) return <Chargement />
    const items = parcours.filter(p => p.type === type)
    if (items.length === 0) return <Vide>Les parcours en ligne arrivent bientôt. En attendant, une personne de la paroisse peut vous accompagner.</Vide>
    return (
      <div className="lignes">
        {items.map(p => {
          const prog = progression.get(p.id)
          return <Ligne key={p.id} to={`/parcours/${p.slug}`} titre={p.titre}>{prog ? (prog.termineLe ? 'Terminé' : `Continuer, ${prog.faites} étape${prog.faites > 1 ? 's' : ''} sur ${prog.total}`) : [p.duree, p.description].filter(Boolean).join('. ')}</Ligne>
        })}
      </div>
    )
  }

  return (
    <Page titre="Découvrir la foi" intro="Vous vous posez des questions sur Dieu, sur Jésus, sur le sens de la vie ? Avancez à votre rythme, sans engagement."
      enTete={<div className="rangee"><Link href="/demarches?type=accompagnement" className="bouton blanc">Parler à un prêtre</Link></div>}>
      <section>
        <h2>Faire les premiers pas</h2>
        {liste('decouvrir')}
      </section>

      <section>
        <h2>Devenir chrétien</h2>
        <p>C&apos;est un chemin, et personne ne le parcourt seul. Demandez le baptême : la paroisse vous rappelle pour une première rencontre.</p>
        <p style={{ marginBottom: 28 }}><Link href="/demarches?type=bapteme" className="bouton">Demander le baptême</Link></p>
        {liste('conversion')}
      </section>

      <section>
        <h2>Aller plus loin</h2>
        <p>Pour les baptisés : la Bible, la prière, l&apos;engagement dans l&apos;Église et la société.</p>
        {liste('approfondir')}
      </section>

      {videos.length > 0 && (
        <section>
          <h2>À regarder</h2>
          <div className="videos">{videos.map(v => <VideoCard key={v.id} ev={v} />)}</div>
        </section>
      )}

      <section id="temoignages">
        <h2>Ils racontent</h2>
        {temoignages.slice(0, tous ? undefined : APERCU).map(t => (
          <blockquote key={t.id} className="temoignage"><p>{t.contenu}</p><footer>{t.auteurNom || 'Anonyme'}</footer></blockquote>
        ))}
        {!tous && temoignages.length > APERCU && <p style={{ margin: '20px 0' }}><button type="button" onClick={() => setTous(true)} className="bouton clair">Lire tous les témoignages</button></p>}
        <FormTemoignage />
      </section>
    </Page>
  )
}

function FormTemoignage() {
  const [nom, setNom] = useState('')
  const [contenu, setContenu] = useState('')
  const [piege, setPiege] = useState('')
  const [envoi, setEnvoi] = useState(false)
  const [notice, setNotice] = useState<{ erreur?: boolean; texte: string } | null>(null)

  async function envoyer(e: FormEvent) {
    e.preventDefault()
    if (piege) return
    if (contenu.trim().length < 10) { setNotice({ erreur: true, texte: 'Écrivez au moins quelques mots.' }); return }
    setEnvoi(true)
    setNotice(null)
    try {
      await deposerTemoignage(contenu.trim(), nom.trim() || undefined)
      setContenu(''); setNom('')
      setNotice({ texte: "Merci. Votre témoignage sera publié après relecture par l'équipe pastorale." })
    } catch {
      setNotice({ erreur: true, texte: "Votre témoignage n'est pas parti. Merci de réessayer." })
    } finally { setEnvoi(false) }
  }

  return (
    <details className="pliant">
      <summary>Raconter ce que Dieu a fait dans ma vie</summary>
      <form onSubmit={envoyer} className="formulaire" style={{ maxWidth: 720 }}>
        <Champ label="Votre témoignage" aide="Il est relu par l'équipe pastorale avant d'être publié.">{id => <textarea id={id} value={contenu} onChange={e => setContenu(e.target.value)} maxLength={3000} className="saisie" />}</Champ>
        <Champ label="Votre prénom (facultatif)" aide="Laissez vide pour rester anonyme.">{id => <input id={id} value={nom} onChange={e => setNom(e.target.value)} className="saisie" />}</Champ>
        <Piege valeur={piege} onChange={setPiege} />
        {notice && <Message erreur={notice.erreur}>{notice.texte}</Message>}
        <div><button type="submit" disabled={envoi} className="bouton">{envoi ? 'Envoi…' : 'Envoyer mon témoignage'}</button></div>
      </form>
    </details>
  )
}
