'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useParams } from 'next/navigation'
import { Check } from 'lucide-react'
import { useAuth } from '../contexts/AuthContext'
import {
  getParcoursBySlug, getEtapes, getEtapesTerminees, terminerEtape, youtubeEmbed,
  TYPE_PARCOURS, APPEL_ACTION, type Parcours, type Etape,
} from '../services/parcours'
import { Markdown } from '../components/Markdown'
import { Quiz } from '../components/Quiz'
import { Chargement, Jauge, Message, Page, Vide } from '../components/Page'

export function ParcoursPage() {
  const { slug } = useParams<{ slug: string }>()
  const { user } = useAuth()
  const [parcours, setParcours] = useState<Parcours | null>(null)
  const [etapes, setEtapes] = useState<Etape[]>([])
  const [terminees, setTerminees] = useState<Map<string, string>>(new Map())
  const [active, setActive] = useState(0)
  const [quizScore, setQuizScore] = useState<number | null>(null)
  const [loading, setLoading] = useState(true)
  const [erreur, setErreur] = useState(false)

  useEffect(() => {
    if (!slug) return
    getParcoursBySlug(slug)
      .then(async p => {
        setParcours(p)
        if (p) setEtapes(await getEtapes(p.id))
      })
      .catch(() => setParcours(null))
      .finally(() => setLoading(false))
  }, [slug])

  useEffect(() => {
    if (!user || !parcours || etapes.length === 0) return
    getEtapesTerminees(user.id, parcours.id).then(t => {
      setTerminees(t)
      // Reprendre à la première étape non terminée.
      const idx = etapes.findIndex(x => !t.has(x.id))
      setActive(idx === -1 ? 0 : idx)
    }).catch(() => {})
  }, [user, parcours, etapes])

  if (loading) return <Page titre="Parcours"><Chargement /></Page>
  if (!parcours) return <Page titre="Parcours introuvable"><Link href="/decouvrir-la-foi" className="bouton">Voir les parcours</Link></Page>

  const etape = etapes[active]
  const embed = youtubeEmbed(etape?.videoUrl ?? null)
  const faites = etapes.filter(e => terminees.has(e.id)).length
  const complet = etapes.length > 0 && faites >= etapes.length
  const retour = TYPE_PARCOURS[parcours.type].route
  const appel = etape ? APPEL_ACTION[etape.appelAction] : null
  const quizOk = !etape || etape.quiz.length === 0 || quizScore !== null

  async function valider(score?: number) {
    if (!etape) return
    if (user) {
      try { await terminerEtape(user.id, etape, score) } catch { setErreur(true); return }
    }
    setErreur(false)
    // Sans compte, la progression ne vit que le temps de la visite.
    setTerminees(t => new Map(t).set(etape.id, new Date().toISOString()))
    setQuizScore(null)
    if (active + 1 < etapes.length) {
      setActive(active + 1)
      window.scrollTo({ top: 0, behavior: 'smooth' })
    }
  }

  const mot = parcours.type === 'neuvaine' ? 'Jour' : 'Étape'
  const derniere = active + 1 >= etapes.length

  return (
    <Page titre={parcours.titre} intro={parcours.description} retour={{ to: retour, label: 'Tous les parcours' }}>
      {!etape ? <Vide>Ce parcours ne contient pas encore d&apos;étape.</Vide> : (
        <div className="cours">
          <nav aria-label="Étapes">
            <Jauge part={(faites / etapes.length) * 100} texte={`${faites} sur ${etapes.length}`} />
            <details className="pliant" open>
              <summary>Toutes les étapes</summary>
              <ol className="cours-etapes">
                {etapes.map((e, i) => (
                  <li key={e.id}>
                    <button type="button" aria-current={i === active ? 'step' : undefined} onClick={() => { setActive(i); setQuizScore(null) }}>
                      <span>{terminees.has(e.id) ? <Check size={18} aria-label="Terminée" /> : i + 1}</span>{e.titre}
                    </button>
                  </li>
                ))}
              </ol>
            </details>
          </nav>

          <article>
            <p>{mot} {active + 1} sur {etapes.length}</p>
            <h2>{etape.titre}</h2>
            {embed && <div className="cadre-video"><iframe src={embed} title={etape.titre} allow="encrypted-media; picture-in-picture" allowFullScreen /></div>}
            <Markdown text={etape.contenu} />

            {etape.quiz.length > 0 && (quizScore === null
              ? <Quiz key={etape.id} questions={etape.quiz} onFinish={setQuizScore} />
              : <div className="quiz"><h3>{quizScore} bonne{quizScore > 1 ? 's' : ''} réponse{quizScore > 1 ? 's' : ''} sur {etape.quiz.length}</h3><button type="button" onClick={() => setQuizScore(null)} className="bouton clair">Refaire le quiz</button></div>)}

            {appel?.to && <div className="quiz"><h3>Pour continuer</h3><Link href={appel.to} className="bouton clair">{appel.label}</Link></div>}

            {erreur && <Message erreur>Votre progression n&apos;a pas été enregistrée. Vérifiez votre connexion et réessayez.</Message>}
            {complet && derniere ? (
              <Message>Bravo, vous avez terminé ce parcours. {user && <Link href={`/parcours/${parcours.slug}/attestation`}>Obtenir mon attestation</Link>}</Message>
            ) : (
              <button type="button" onClick={() => valider(quizScore ?? undefined)} disabled={!quizOk} className="bouton">
                {derniere ? 'Terminer le parcours' : terminees.has(etape.id) ? 'Continuer' : "J'ai terminé, continuer"}
              </button>
            )}
            {!user && <p><Link href="/connexion">Connectez-vous</Link> pour garder votre progression et recevoir une attestation.</p>}
          </article>
        </div>
      )}
    </Page>
  )
}
