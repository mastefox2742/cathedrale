'use client'

import { useRef, useState } from 'react'
import Link from 'next/link'
import { ArrowLeft, ArrowRight } from 'lucide-react'
import { Page } from '../../components/Page'
import { ETAPES_CHAPELET, mysteresDuJour, PRIERES } from '../../lib/priere'
import { jourBrazzaville } from '../../lib/moment'
import { nomDuJour } from '../../lib/horaires'

const DERNIERE = ETAPES_CHAPELET.length - 1

/** Chapelet guidé : une prière à la fois, un grain à la fois. */
export function ChapeletPage() {
  const m = mysteresDuJour(jourBrazzaville())
  const [n, setN] = useState(0)
  const haut = useRef<HTMLElement>(null)
  const { priere, mystere, grain, sur } = ETAPES_CHAPELET[n]

  function aller(vers: number) {
    setN(Math.min(DERNIERE, Math.max(0, vers)))
    const r = haut.current?.getBoundingClientRect()
    if (r && r.top < 0) haut.current?.scrollIntoView()
  }

  return (
    <Page titre="Le chapelet" intro={`Ce ${nomDuJour()}, nous méditons les ${m.nom.toLowerCase()}.`} retour={{ to: '/prier', label: 'Prier' }}>
      <div className="chapelet">
        <section className="chapelet-priere" ref={haut} aria-label="Prière en cours">
          <p className="chapelet-mystere">{mystere === undefined ? (n < 8 ? 'Pour commencer' : 'Pour finir') : `${mystere + 1}. ${m.liste[mystere]}`}</p>
          <div aria-live="polite">
            <h2>{PRIERES[priere].nom}{grain && <span className="invisible">, {grain} sur {sur}</span>}</h2>
            <div className="lecture">{PRIERES[priere].texte.map(p => <p key={p}>{p}</p>)}</div>
          </div>
          <div className="grains" aria-hidden="true">
            {sur && Array.from({ length: sur }, (_, i) => <i key={i} className={i < grain! ? 'dit' : ''} />)}
          </div>
          <div className="chapelet-boutons">
            <button type="button" className="bouton contour" onClick={() => aller(n - 1)} disabled={n === 0}><ArrowLeft size={22} aria-hidden="true" />Avant</button>
            {n < DERNIERE
              ? <button type="button" className="bouton or" onClick={() => aller(n + 1)}>{n === 0 ? 'Commencer' : 'Continuer'}<ArrowRight size={22} aria-hidden="true" /></button>
              : <Link href="/prier" className="bouton or">Terminer</Link>}
          </div>
          <div className="chapelet-avance" aria-hidden="true"><i style={{ transform: `scaleX(${n / DERNIERE})` }} /></div>
        </section>

        <section>
          <h2>{m.nom}</h2>
          <ol className="mysteres">
            {m.liste.map((x, i) => (
              <li key={x} className={mystere === i ? 'actuel' : undefined}>
                <button type="button" aria-current={mystere === i ? 'step' : undefined} onClick={() => aller(ETAPES_CHAPELET.findIndex(e => e.mystere === i))}>{x}</button>
              </li>
            ))}
          </ol>
        </section>
      </div>
    </Page>
  )
}
