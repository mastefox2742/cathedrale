'use client'

import { useEffect, useState } from 'react'
import { getGroupes, type Groupe } from '../services/groupes'
import { AdhesionModal } from '../components/AdhesionModal'
import { Chargement, Choix, MaParoisse, Page, Vide } from '../components/Page'

const CATEGORIES: Record<string, string> = {
  jeunesse: 'Jeunesse', priere: 'Prière', biblique: 'Bible', choeur: 'Chant et musique', liturgie: 'Service de la messe',
  catechisme: 'Catéchisme', famille: 'Familles', benevolat: 'Solidarité', association: 'Associations',
}

export function GroupesPage() {
  const [groupes, setGroupes] = useState<Groupe[] | null>(null)
  const [categorie, setCategorie] = useState('tous')
  const [adhesion, setAdhesion] = useState<Groupe | null>(null)

  useEffect(() => { getGroupes().then(setGroupes).catch(() => setGroupes([])) }, [])

  const presentes = Object.keys(CATEGORIES).filter(c => groupes?.some(g => g.categorie === c))
  const visibles = groupes?.filter(g => categorie === 'tous' || g.categorie === categorie) ?? []

  return (
    <Page titre="Groupes et jeunesse" intro="Prier, chanter, servir : on ne vit pas sa foi seul. Trouvez votre groupe." enTete={<MaParoisse />}>
      {presentes.length > 1 && (
        <div style={{ marginBottom: 32 }}>
          <Choix label="Type de groupe" valeur={categorie} onChange={setCategorie}
            options={[{ cle: 'tous', texte: 'Tous' }, ...presentes.map(c => ({ cle: c, texte: CATEGORIES[c] }))]} />
        </div>
      )}
      {!groupes ? <Chargement /> : visibles.length === 0 ? <Vide>Cette paroisse n&apos;a pas encore présenté ses groupes.</Vide> : (
        <div className="fiches">
          {visibles.map(g => (
            <article key={g.id} className="fiche">
              <h2 style={{ fontSize: '1.45rem' }}>{g.titre}</h2>
              <p>{g.description}</p>
              {g.horaire && <strong>{g.horaire}</strong>}
              <div className="fin"><button type="button" onClick={() => setAdhesion(g)} className="bouton clair">Rejoindre ce groupe</button></div>
            </article>
          ))}
        </div>
      )}
      {adhesion && <AdhesionModal groupe={adhesion} onClose={() => setAdhesion(null)} />}
    </Page>
  )
}
