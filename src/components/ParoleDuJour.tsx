'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { BookOpenText } from 'lucide-react'
import { dateBrazzaville, isoBrazzaville } from '../lib/moment'
import { chargerTextes, versetDe } from '../lib/priere'

/** Verset de l'Évangile du jour, à côté d'une Bible ouverte. */
export function ParoleDuJour() {
  const [evangile, setEvangile] = useState<ReturnType<typeof versetDe>>(null)
  useEffect(() => { chargerTextes(isoBrazzaville(), 'messe').then(t => setEvangile(versetDe(t))).catch(() => {}) }, [])
  return (
    <section className="cadre evangile">
      <div>
        <h2><BookOpenText size={26} aria-hidden="true" />L&apos;Évangile de ce {dateBrazzaville({ weekday: 'long', day: 'numeric', month: 'long' })}</h2>
        <blockquote>{evangile ? `« ${evangile.verset} »` : 'Prenez un moment avec la Parole de Dieu.'}</blockquote>
        {evangile && <p>{evangile.reference}</p>}
        <Link href="/liturgie" className="bouton">Lire l&apos;Évangile du jour</Link>
      </div>
      <img src="/photos/bible.webp" alt="Une Bible ouverte" loading="lazy" className="ogive" />
    </section>
  )
}
