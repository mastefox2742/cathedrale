'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { BookOpenText, HandHeart } from 'lucide-react'
import { dateBrazzaville, isoBrazzaville, tempsLiturgique } from '../lib/moment'
import { chargerTextes, versetDe, type PartieOffice } from '../lib/priere'

/** « … » (Lc 2, 36-40) → Lc 2, 36-40 */
const reference = (t: PartieOffice) => /\(([^«»]+)\)$/.exec(t.sousTitre)?.[1] ?? ''

/** Première partie de l'accueil : le verset du jour et les textes de la messe, à lire sur place. */
export function LiturgieDuJour() {
  const [textes, setTextes] = useState<PartieOffice[]>([])
  const [ouvert, setOuvert] = useState<number | null>(null)
  useEffect(() => { chargerTextes(isoBrazzaville(), 'messe').then(setTextes).catch(() => {}) }, [])
  const evangile = versetDe(textes)
  const texte = ouvert === null ? null : textes[ouvert]

  return (
    <section className="cadre liturgie-jour">
      <span className="fil" aria-hidden="true" />
      <h2>La liturgie du {dateBrazzaville({ weekday: 'long', day: 'numeric', month: 'long' })}</h2>
      <p>{tempsLiturgique().label}</p>
      <blockquote>{evangile ? `« ${evangile.verset} »` : 'Prenez un moment avec la Parole de Dieu.'}</blockquote>
      <div className="rangee">
        <Link href="/liturgie" className="bouton"><BookOpenText size={22} aria-hidden="true" />Lire l&apos;Évangile du jour</Link>
        <Link href="/prier" className="bouton clair"><HandHeart size={22} aria-hidden="true" />Prier</Link>
      </div>
      {textes.length > 0 && (
        <div className="liturgie-textes">
          <div className="liturgie-choix">
            {textes.map((t, i) => (
              <button key={i} type="button" aria-expanded={ouvert === i} aria-controls="texte-messe" onClick={() => setOuvert(o => o === i ? null : i)}>
                <strong>{t.titre || 'Lecture'}</strong>
                <span>{reference(t)}</span>
              </button>
            ))}
          </div>
          <div id="texte-messe" aria-live="polite">
            {texte && (
              <div className="lecture" key={ouvert}>
                {texte.sousTitre && <h3>{texte.sousTitre}</h3>}
                <div dangerouslySetInnerHTML={{ __html: texte.html }} />
                <p className="source">Textes liturgiques : <a href="https://www.aelf.org" target="_blank" rel="noopener noreferrer">AELF</a></p>
              </div>
            )}
          </div>
        </div>
      )}
    </section>
  )
}
