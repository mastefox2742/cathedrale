'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { getArchidiocese, type Archidiocese } from '../services/archidiocese'
import { Markdown } from '../components/Markdown'
import { Choix, Ligne, Page } from '../components/Page'
import { Frise } from '../components/Frise'
import { Visages } from '../components/Visages'
import { DATES } from '../config/eglise'

type Sujet = 'tout' | 'eglise' | 'cathedrale'
const SUJETS: { cle: Sujet; texte: string }[] = [{ cle: 'tout', texte: 'Les grandes dates' }, { cle: 'eglise', texte: "L'archidiocèse" }, { cle: 'cathedrale', texte: 'La cathédrale' }]

export function HistoirePage() {
  const [archidiocese, setArchidiocese] = useState<Archidiocese | null>(null)
  const [sujet, setSujet] = useState<Sujet>('tout')
  useEffect(() => { getArchidiocese().then(setArchidiocese).catch(() => {}) }, [])

  return (
    <Page titre="Notre histoire" intro="D'une mission au bord du fleuve Congo à l'archidiocèse d'aujourd'hui.">
      <section>
        <Choix label="Choisir un sujet" valeur={sujet} onChange={setSujet} options={SUJETS} />
        <Frise key={sujet} etapes={DATES.filter(d => sujet === 'tout' ? d.repere : d.sujet === sujet)} />
      </section>

      {archidiocese?.histoire && (
        <section id="archidiocese">
          <h2>L&apos;archidiocèse de Brazzaville</h2>
          {archidiocese.presentation && <p>{archidiocese.presentation}</p>}
          <details className="pliant"><summary>Lire son histoire</summary><div><Markdown text={archidiocese.histoire} /></div></details>
        </section>
      )}

      <section id="cardinal" className="vie">
        <img src="/cardinal-biayenda.webp" alt="Portrait du cardinal Émile Biayenda" width={768} height={1024} loading="lazy" className="ogive" />
        <div>
          <h2 style={{ marginBottom: 20 }}>Le cardinal Émile Biayenda</h2>
          <blockquote className="lecture">« Où laisserais-je ce peuple qui m&apos;a été confié&nbsp;? »</blockquote>
          <p style={{ margin: '8px 0 28px' }}>Quelques jours avant son assassinat, en mars 1977</p>
          <p style={{ marginBottom: 28 }}>Premier cardinal congolais, il repose dans la cathédrale depuis 1977. L&apos;Église étudie sa béatification.</p>
          <Link href="/eveques/emile-biayenda" className="bouton">Lire sa vie</Link>
        </div>
      </section>

      <section>
        <h2>Les évêques et archevêques</h2>
        <p>Touchez un nom pour lire son histoire.</p>
        <Visages />
      </section>

      <section>
        <h2>Aller plus loin</h2>
        <Ligne to="/cathedrale" titre="La cathédrale du Sacré-Cœur">Son histoire, ce qu&apos;il faut voir, comment venir</Ligne>
      </section>
    </Page>
  )
}
