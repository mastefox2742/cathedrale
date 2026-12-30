'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useParoisse } from '../contexts/ParoisseContext'
import { getArchidiocese } from '../services/archidiocese'
import { ARCHEVEQUE } from '../config/eveques'
import { ARCHIDIOCESE_CHIFFRES, ARCHIDIOCESE_RECIT } from '../config/eglise'
import { Page } from '../components/Page'
import { Portes } from '../components/Portes'
import { Chiffres, Recit } from '../components/Recit'
import { Visages } from '../components/Visages'

export function ArchidiocesePage() {
  const { paroisses } = useParoisse()
  const [presentation, setPresentation] = useState<string | null>(null)
  useEffect(() => { getArchidiocese().then(a => setPresentation(a?.presentation ?? null)).catch(() => {}) }, [])

  return (
    <Page titre="L'archidiocèse de Brazzaville" intro="La grande famille des catholiques de Brazzaville et des environs.">
      <section>
        <div className="texte chapeau">
          <p>Un diocèse, c&apos;est l&apos;Église d&apos;un lieu : des hommes, des femmes et des enfants réunis dans leurs paroisses, autour de leur évêque. Celui de Brazzaville est un archidiocèse, car il veille aussi sur ses voisins, Kinkala et Gamboma.</p>
          {presentation && <p>{presentation}</p>}
        </div>
        <Chiffres liste={ARCHIDIOCESE_CHIFFRES} />
        <p className="sources">Chiffres de 2022, Annuaire pontifical, relevés par <a href="https://www.catholic-hierarchy.org/diocese/dbraz.html" target="_blank" rel="noopener noreferrer">Catholic-Hierarchy</a>.</p>
      </section>

      <Recit chapitres={ARCHIDIOCESE_RECIT} />

      <section>
        <div className="rangee">
          <Link href="/histoire" className="bouton">Voir toutes les grandes dates</Link>
          <Link href="/cathedrale" className="bouton clair">Découvrir la cathédrale</Link>
        </div>
      </section>

      <section className="pasteur">
        <img src={ARCHEVEQUE.photo} alt={ARCHEVEQUE.nom} width={900} height={1127} loading="lazy" className="ogive" />
        <div>
          <h2>Son pasteur</h2>
          <p className="pasteur-role">{ARCHEVEQUE.nom}, archevêque depuis le 21 novembre 2021</p>
          <p style={{ marginTop: 16 }}>{ARCHEVEQUE.resume}</p>
          <blockquote>« {ARCHEVEQUE.devise?.texte} »</blockquote>
          <Link href="/archeveque" className="bouton">Lire sa vie</Link>
        </div>
      </section>

      <section>
        <h2>Ils ont guidé l&apos;Église de Brazzaville</h2>
        <p>De 1886 à aujourd&apos;hui. Touchez un nom pour lire son histoire.</p>
        <Visages />
      </section>

      <section>
        <h2>Entrer dans la vie de l&apos;archidiocèse</h2>
        <Portes colonnes={3} liste={[
          { to: '/paroisses', titre: 'Nos paroisses', texte: paroisses.length > 1 ? `${paroisses.length} paroisses dans l'annuaire` : 'Trouver celle de votre quartier' },
          { to: '/groupes', titre: 'Groupes et mouvements', texte: 'Prier, chanter et servir' },
          { to: '/contact', titre: 'Nous contacter', texte: 'Adresse, téléphone, message', photo: '/cathedrale.webp' },
        ]} />
      </section>
    </Page>
  )
}
