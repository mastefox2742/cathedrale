'use client'

import { useEffect, useState } from 'react'
import { getHomelies, type Homelie } from '../services/homelies'
import { Champ, Chargement, Page, Vide } from '../components/Page'
import { dateBrazzaville } from '../lib/moment'

export function HomeliesPage() {
  const [homelies, setHomelies] = useState<Homelie[] | null>(null)
  const [recherche, setRecherche] = useState('')

  useEffect(() => { getHomelies().then(setHomelies).catch(() => setHomelies([])) }, [])

  const q = recherche.trim().toLowerCase()
  const visibles = homelies?.filter(h => !q || `${h.titre} ${h.pretre} ${h.liturgieRef ?? ''}`.toLowerCase().includes(q)) ?? []

  return (
    <Page etroit titre="Homélies" intro="Relire ou réécouter la parole de nos prêtres.">
      {(homelies?.length ?? 0) > 5 && (
        <div className="outils"><Champ label="Chercher un titre ou un prêtre">{id => <input id={id} type="search" value={recherche} onChange={e => setRecherche(e.target.value)} className="saisie" />}</Champ></div>
      )}
      {!homelies ? <Chargement /> : visibles.length === 0 ? <Vide>{q ? 'Aucune homélie ne correspond à votre recherche.' : 'Aucune homélie publiée pour le moment.'}</Vide> : visibles.map(h => (
        <details key={h.id} className="pliant">
          <summary><span>{h.titre}<small style={{ display: 'block', fontWeight: 400, fontSize: '1.05rem' }}>{h.pretre}, {dateBrazzaville({ day: 'numeric', month: 'long', year: 'numeric' }, new Date(h.date.slice(0, 10) + 'T12:00:00Z'))}</small></span></summary>
          <div>
            {h.audioUrl && <audio controls preload="none" src={h.audioUrl} style={{ width: '100%', marginBottom: 20 }} />}
            {h.liturgieRef && <p style={{ marginBottom: 14 }}><strong>{h.liturgieRef}</strong></p>}
            <div className="lecture">{h.texte.split('\n\n').map((p, i) => <p key={i}>{p}</p>)}</div>
          </div>
        </details>
      ))}
    </Page>
  )
}
