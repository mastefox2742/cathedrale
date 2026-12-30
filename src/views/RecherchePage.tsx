'use client'

import { useEffect, useMemo, useState, type FormEvent } from 'react'
import { useParoisse } from '../contexts/ParoisseContext'
import { getAnnonces } from '../services/annonces'
import { getHomelies } from '../services/homelies'
import { useSearchParams } from '../lib/navigation'
import { ACTIONS, MENU, LEGAL } from '../config/menu'
import { EVEQUES, lienEveque } from '../config/eveques'
import { Champ, Ligne, Page, Vide } from '../components/Page'

interface Resultat { to: string; titre: string; detail: string; mots: string }

/** « Évangile » se trouve aussi en tapant « evangile ». */
const simple = (t: string) => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()

const PAGES: Resultat[] = [...MENU.flatMap(g => g.liens.map(l => ({ ...l, groupe: g.titre }))), ...[...ACTIONS, ...LEGAL].map(l => ({ ...l, groupe: 'Informations' }))]
  .map(l => ({ to: l.to, titre: l.label, detail: l.groupe, mots: simple(`${l.label} ${l.groupe} ${l.mots ?? ''}`) }))
  .concat(EVEQUES.map(e => ({ to: lienEveque(e), titre: e.nom, detail: `${e.role}, ${e.dates.toLowerCase()}`, mots: simple(`${e.nom} ${e.role} eveque archeveque histoire`) })))

export function RecherchePage() {
  const [params, setParams] = useSearchParams()
  const { paroisses } = useParoisse()
  const [saisie, setSaisie] = useState(params.get('q') ?? '')
  const [contenus, setContenus] = useState<Resultat[]>([])

  useEffect(() => {
    const ajouter = (r: Resultat[]) => setContenus(c => [...c, ...r])
    getAnnonces().then(l => ajouter(l.map(a => ({ to: '/annonces', titre: a.titre, detail: 'Annonce', mots: simple(`${a.titre} ${a.desc}`) })))).catch(() => {})
    getHomelies().then(l => ajouter(l.map(h => ({ to: '/homelies', titre: h.titre, detail: `Homélie, ${h.pretre}`, mots: simple(`${h.titre} ${h.pretre} ${h.liturgieRef ?? ''}`) })))).catch(() => {})
  }, [])

  const resultats = useMemo(() => {
    const mots = simple(saisie).split(/\s+/).filter(m => m.length > 1)
    if (!mots.length) return null
    const lieux = paroisses.map(p => ({ to: `/paroisses/${p.slug}`, titre: p.nom, detail: p.quartier ? `Paroisse, ${p.quartier}` : 'Paroisse', mots: simple(`${p.nom} ${p.quartier ?? ''} paroisse`) }))
    return [...PAGES, ...lieux, ...contenus].filter(r => mots.every(m => r.mots.includes(m))).slice(0, 30)
  }, [saisie, paroisses, contenus])

  function envoyer(e: FormEvent) {
    e.preventDefault()
    setParams(saisie.trim() ? { q: saisie.trim() } : {})
  }

  return (
    <Page etroit titre="Rechercher">
      <form onSubmit={envoyer} role="search">
        <Champ label="Que cherchez-vous ?" aide="Par exemple : messe, mariage, Bacongo">
          {id => <input id={id} className="saisie" type="search" value={saisie} onChange={e => setSaisie(e.target.value)} autoComplete="off" />}
        </Champ>
      </form>
      <div aria-live="polite" style={{ marginTop: 28 }}>
        {resultats && (resultats.length > 0
          ? <div className="lignes">{resultats.map((r, i) => <Ligne key={r.to + i} to={r.to} titre={r.titre}>{r.detail}</Ligne>)}</div>
          : <Vide>Rien ne correspond à « {saisie} ». Essayez un mot plus court, ou appelez votre paroisse.</Vide>)}
      </div>
    </Page>
  )
}
