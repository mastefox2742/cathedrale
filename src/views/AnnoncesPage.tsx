'use client'

import { useEffect, useState } from 'react'
import { getAnnonces, type Annonce } from '../services/annonces'
import { FicheAnnonce } from '../components/FicheAnnonce'
import { LettreInfo } from '../components/LettreInfo'
import { Chargement, Choix, MaParoisse, Page, Vide } from '../components/Page'

export function AnnoncesPage() {
  const [annonces, setAnnonces] = useState<Annonce[] | null>(null)
  const [tag, setTag] = useState('tous')

  useEffect(() => { getAnnonces().then(setAnnonces).catch(() => setAnnonces([])) }, [])

  const tags = [...new Set(annonces?.map(a => a.tag) ?? [])]
  const visibles = annonces?.filter(a => tag === 'tous' || a.tag === tag) ?? []

  return (
    <Page titre="Annonces" intro="Les rendez-vous et les nouvelles de la paroisse." enTete={<MaParoisse />}>
      {tags.length > 1 && (
        <div style={{ marginBottom: 28 }}>
          <Choix label="Sujet" valeur={tag} onChange={setTag} options={[{ cle: 'tous', texte: 'Toutes' }, ...tags.map(t => ({ cle: t as string, texte: t }))]} />
        </div>
      )}
      {!annonces ? <Chargement /> : visibles.length === 0 ? <Vide>Aucune annonce pour le moment. Les prochains rendez-vous apparaîtront ici.</Vide> : (
        <div className="lignes">{visibles.map(a => <FicheAnnonce key={a.id} titre={a.titre} texte={a.desc} date={a.date} image={a.imageUrl} />)}</div>
      )}
      <section id="lettre" style={{ maxWidth: 640 }}>
        <h2>Recevoir les nouvelles par email</h2>
        <LettreInfo />
      </section>
    </Page>
  )
}
