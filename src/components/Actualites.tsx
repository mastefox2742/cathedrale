'use client'

import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { ArrowLeft, ArrowRight, PlayCircle } from 'lucide-react'
import { getAnnonces, type Annonce, type TagType } from '../services/annonces'
import { getDirectsAVenir, type Direct } from '../services/mediation'
import { dateBrazzaville, isoBrazzaville } from '../lib/moment'

const PHOTOS: Record<TagType, string> = { Liturgie: '/photos/messe.webp', Formation: '/photos/enfants.webp', 'Prière': '/photos/bougie.webp', 'Événement': '/photos/facade.webp' }

/** Épinglées d'abord, puis les prochains rendez-vous, puis les plus récents déjà passés. */
function classer(liste: Annonce[]): Annonce[] {
  const auj = isoBrazzaville()
  const passe = (a: Annonce) => a.date.slice(0, 10) < auj
  return [...liste].sort((a, b) =>
    Number(b.epingle) - Number(a.epingle) || Number(passe(a)) - Number(passe(b)) ||
    (passe(a) ? b.date.localeCompare(a.date) : a.date.localeCompare(b.date)))
}

export function Actualites() {
  const [annonces, setAnnonces] = useState<Annonce[]>([])
  const [direct, setDirect] = useState<Direct | null>(null)
  const bande = useRef<HTMLDivElement>(null)
  useEffect(() => {
    getAnnonces().then(d => setAnnonces(classer(d).slice(0, 6))).catch(() => {})
    getDirectsAVenir().then(d => setDirect(d[0] ?? null)).catch(() => {})
  }, [])
  const nombre = annonces.length + (direct ? 1 : 0)

  function glisser(sens: number) {
    const b = bande.current
    const [une, deux] = b ? Array.from(b.children) as HTMLElement[] : []
    if (b && deux) b.scrollBy({ left: sens * (deux.offsetLeft - une.offsetLeft), behavior: 'smooth' })
  }

  return (
    <section className="actualites">
      <div className="cadre actualites-tete">
        <h2>Les actualités</h2>
        {nombre > 0 && (
          <div className="rangee">
            {nombre > 1 && <button type="button" className="fleche" aria-label="Actualités précédentes" onClick={() => glisser(-1)}><ArrowLeft size={24} aria-hidden="true" /></button>}
            {nombre > 1 && <button type="button" className="fleche" aria-label="Actualités suivantes" onClick={() => glisser(1)}><ArrowRight size={24} aria-hidden="true" /></button>}
            <Link href="/annonces" className="bouton or">Tout voir</Link>
          </div>
        )}
      </div>
      {nombre > 0 ? (
        <div className="bande" ref={bande}>
          {direct && (
            <Link href="/tv" className="une">
              <img src="/photos/homelie.webp" alt="" loading="lazy" />
              <span><PlayCircle size={84} strokeWidth={1.4} aria-hidden="true" />{direct.statut === 'en_direct' ? 'En direct maintenant' : `En direct ${new Date(direct.debut).toLocaleString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit', timeZone: 'Africa/Brazzaville' })}`}</span>
              <span><strong>{direct.titre}</strong></span>
            </Link>
          )}
          {annonces.map(a => {
            const d = new Date(a.date.slice(0, 10) + 'T12:00:00Z')
            return (
              <Link key={a.id} href="/annonces" className="une">
                <img src={a.imageUrl ?? PHOTOS[a.tag] ?? '/photos/facade.webp'} alt="" loading="lazy" />
                <time dateTime={a.date}><b>{dateBrazzaville({ day: 'numeric' }, d)}</b>{dateBrazzaville({ month: 'long' }, d)}, {dateBrazzaville({ weekday: 'long' }, d)}</time>
                <span><strong>{a.titre}</strong>{a.desc && <span className="une-texte">{a.desc}</span>}</span>
              </Link>
            )
          })}
        </div>
      ) : (
        <div className="cadre"><p className="actualites-vide">Les prochaines annonces de l&apos;archidiocèse paraîtront ici. En attendant, <Link href="/tv">regardez nos vidéos</Link> ou <Link href="/annonces#lettre">recevez les nouvelles par email</Link>.</p></div>
      )}
    </section>
  )
}
