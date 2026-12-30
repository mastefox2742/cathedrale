'use client'

import { useEffect, useState, type FormEvent } from 'react'
import { useNavigate } from '../../lib/navigation'
import { useAuth } from '../../contexts/AuthContext'
import { getIntentionsPubliques, deposerIntention, prierPour, type PrayerIntention } from '../../services/prieres'
import { CLE_BROUILLON_INTENTION, dateBrazzaville } from '../../lib/moment'
import { Champ, Message, Page, Vide } from '../../components/Page'

export function MurPrierePage() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [intentions, setIntentions] = useState<PrayerIntention[]>([])
  const [dejaPrie, setDejaPrie] = useState<Set<string>>(new Set())
  const [contenu, setContenu] = useState('')
  const [isPublic, setIsPublic] = useState(true)
  const [anonyme, setAnonyme] = useState(false)
  const [envoi, setEnvoi] = useState(false)
  const [notice, setNotice] = useState<string | null>(null)

  useEffect(() => {
    getIntentionsPubliques().then(setIntentions).catch(() => setIntentions([]))
    // Intention commencée sur l'accueil, ou avant de passer par la connexion.
    queueMicrotask(() => {
      try { setContenu(sessionStorage.getItem(CLE_BROUILLON_INTENTION) ?? '') } catch { /* stockage indisponible */ }
    })
  }, [])

  function ecrire(texte: string) {
    setContenu(texte)
    try {
      if (texte) sessionStorage.setItem(CLE_BROUILLON_INTENTION, texte)
      else sessionStorage.removeItem(CLE_BROUILLON_INTENTION)
    } catch { /* stockage indisponible */ }
  }

  async function prier(i: PrayerIntention) {
    if (dejaPrie.has(i.id)) return
    setDejaPrie(s => new Set(s).add(i.id))
    try {
      const n = await prierPour(i.id)
      setIntentions(list => list.map(x => x.id === i.id ? { ...x, nb_prieres: n } : x))
    } catch { /* compteur indicatif */ }
  }

  async function deposer(e: FormEvent) {
    e.preventDefault()
    if (!user) { navigate('/connexion'); return }
    if (contenu.trim().length < 3) return
    setEnvoi(true)
    setNotice(null)
    try {
      await deposerIntention(user.id, contenu.trim(), isPublic, anonyme)
      ecrire('')
      setNotice('Votre intention a été confiée à la communauté. Que Dieu vous bénisse.')
      getIntentionsPubliques().then(setIntentions).catch(() => {})
    } catch {
      setNotice('Une erreur est survenue. Merci de réessayer.')
    } finally {
      setEnvoi(false)
    }
  }

  return (
    <Page etroit titre="Intentions de prière" intro="Confiez une intention, et priez pour celles des autres." retour={{ to: '/prier', label: 'Prier' }}>
      <form onSubmit={deposer} className="formulaire">
        <Champ label="Votre intention">{id => <textarea id={id} value={contenu} onChange={e => ecrire(e.target.value)} maxLength={500} className="saisie" />}</Champ>
        {user && (
          <div>
            <label className="coche"><input type="checkbox" checked={isPublic} onChange={e => setIsPublic(e.target.checked)} />Montrer mon intention sur cette page</label>
            <label className="coche"><input type="checkbox" checked={anonyme} onChange={e => setAnonyme(e.target.checked)} />Ne pas afficher mon nom</label>
          </div>
        )}
        {notice && <Message erreur={notice.startsWith('Une erreur')}>{notice}</Message>}
        <button type="submit" disabled={envoi || (!!user && contenu.trim().length < 3)} className="bouton">
          {user ? (envoi ? 'Envoi…' : 'Confier mon intention') : 'Me connecter pour la confier'}
        </button>
        {!user && <p className="note">Un compte gratuit est demandé. Votre texte vous attendra ici après la connexion.</p>}
      </form>

      <section>
        <h2>Prions ensemble</h2>
        {intentions.length === 0 ? <Vide>Aucune intention n&apos;est publiée pour le moment. La vôtre peut être la première.</Vide> : intentions.map(i => (
          <article key={i.id} className="priere-mur">
            <div>
              <p>{i.contenu}</p>
              <small>{dateBrazzaville({ day: 'numeric', month: 'long' }, new Date(i.created_at))}{i.nb_prieres ? `, ${i.nb_prieres} ${i.nb_prieres > 1 ? 'personnes ont prié' : 'personne a prié'}` : ''}</small>
            </div>
            <button type="button" onClick={() => prier(i)} disabled={dejaPrie.has(i.id)} className="bouton clair">{dejaPrie.has(i.id) ? 'Merci' : 'Je prie'}</button>
          </article>
        ))}
      </section>
    </Page>
  )
}
