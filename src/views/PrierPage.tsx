'use client'

import { useEffect, useState } from 'react'
import { getParcoursPublies, type Parcours } from '../services/parcours'
import { Choix, Ligne, Page } from '../components/Page'
import { ConfierIntention } from '../components/ConfierIntention'
import { ParoleDuJour } from '../components/ParoleDuJour'
import { Portes } from '../components/Portes'
import { heureBrazzaville, jourBrazzaville, momentDuJour } from '../lib/moment'
import { mysteresDuJour, OFFICES, PRIERES, type ClePriere } from '../lib/priere'

const TOUJOURS = (['pater', 'ave', 'gloria', 'credo', 'salve'] as const).map(cle => ({ cle, texte: PRIERES[cle].nom }))

export function PrierPage() {
  const [neuvaines, setNeuvaines] = useState<Parcours[]>([])
  const [priere, setPriere] = useState<ClePriere>('pater')
  const moment = momentDuJour(heureBrazzaville())
  const office = OFFICES.find(o => o.key === moment.office)!

  useEffect(() => { getParcoursPublies(['neuvaine', 'retraite']).then(setNeuvaines).catch(() => {}) }, [])

  return (
    <div className="page-prier">
      <Page titre="Prier" intro={`${moment.salut}. Posez vos soucis un instant, Dieu vous écoute.`}>
        <section>
          <h2>Comment voulez-vous prier&nbsp;?</h2>
          <Portes colonnes={3} liste={[
            { to: '/prier/chapelet', titre: 'Le chapelet, pas à pas', texte: `${mysteresDuJour(jourBrazzaville()).nom} aujourd'hui` },
            { to: `/liturgie?office=${office.key}`, titre: office.moment, texte: `${office.label}, avec toute l'Église`, photo: '/photos/autel.webp' },
            { to: '/prier/mur', titre: 'Prier pour les autres', texte: 'Lire et porter leurs intentions' },
          ]} />
        </section>
      </Page>

      <ParoleDuJour />
      <ConfierIntention />

      <div className="cadre page-corps">
        <section>
          <h2>Les prières de toujours</h2>
          <Choix label="Prière affichée" options={TOUJOURS} valeur={priere} onChange={setPriere} />
          <div className="lecture priere-carte" key={priere} aria-live="polite">{PRIERES[priere].texte.map(p => <p key={p}>{p}</p>)}</div>
        </section>

        {neuvaines.length > 0 && (
          <section>
            <h2>Prier plusieurs jours de suite</h2>
            <div className="lignes">
              {neuvaines.map(n => <Ligne key={n.id} to={`/parcours/${n.slug}`} titre={n.titre}>{[n.duree, n.description].filter(Boolean).join('. ')}</Ligne>)}
            </div>
          </section>
        )}
      </div>
    </div>
  )
}
