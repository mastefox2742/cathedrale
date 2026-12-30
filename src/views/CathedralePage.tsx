'use client'

import Link from 'next/link'
import { Grid2x2, Heart, House, Landmark, Users } from 'lucide-react'
import { Croix } from '../components/icones'
import { useParoisse } from '../contexts/ParoisseContext'
import { messesDe } from '../lib/horaires'
import { Page } from '../components/Page'
import { Chiffres, Recit } from '../components/Recit'
import { CATHEDRALE_CHIFFRES, CATHEDRALE_RECIT } from '../config/eglise'
import { ContactsParoisse, TableauMesses } from './HorairesPage'

const A_VOIR = [
  { icone: Grid2x2, titre: 'Les vitraux', texte: 'Ils datent de la construction. Le nom des bienfaiteurs qui les ont offerts y est inscrit.' },
  { icone: Users, titre: 'Saint Pierre et saint Paul', texte: "Deux grandes statues peintes accueillent les visiteurs à l'entrée principale, tournée vers l'orient." },
  { icone: Croix, titre: 'Les tombes', texte: <><Link href="/eveques/emile-biayenda">Le cardinal Émile Biayenda</Link> et <Link href="/eveques/theophile-mbemba">Mgr Théophile Mbemba</Link> reposent ici.</> },
  { icone: Landmark, titre: 'La statue de Mgr Augouard', texte: <>En granit bleu, elle se tient devant la cathédrale depuis 1926. <Link href="/eveques/prosper-augouard">Il en fut le bâtisseur.</Link></> },
  { icone: Heart, titre: 'La Vierge de la mission', texte: 'Derrière la cathédrale, cette petite statue offerte en 1885 est la plus ancienne du Congo.' },
  { icone: House, titre: 'Le palais épiscopal', texte: "La maison de l'évêque, bâtie en 1893, est l'un des plus anciens bâtiments de la mission." },
]

export function CathedralePage() {
  const { paroisses } = useParoisse()
  const cathedrale = paroisses.find(p => p.slug === 'cathedrale-sacre-coeur') ?? null

  return (
    <Page titre="La cathédrale du Sacré-Cœur" intro="La plus ancienne cathédrale d'Afrique centrale encore conservée. Elle est ouverte à tous, croyants ou simples visiteurs." retour={{ to: '/archidiocese', label: "L'archidiocèse" }}>
      <section>
        <img src="/cathedrale.webp" alt="La façade et les tours de la cathédrale du Sacré-Cœur" className="grande-photo" />
      </section>

      <section>
        <p className="chapeau">Elle domine la ville depuis plus de cent trente ans. Des générations de Brazzavillois y ont été baptisées, mariées et accompagnées jusqu&apos;à leur dernière demeure.</p>
        <Chiffres liste={CATHEDRALE_CHIFFRES} />
      </section>

      <Recit chapitres={CATHEDRALE_RECIT} />

      <section>
        <Link href="/histoire" className="bouton clair">Voir toutes les grandes dates</Link>
      </section>

      <section>
        <h2>À voir pendant la visite</h2>
        <dl className="a-voir">
          {A_VOIR.map(({ icone: Icone, titre, texte }) => <div key={titre}><dt><span className="medaillon"><Icone size={26} aria-hidden="true" /></span>{titre}</dt><dd>{texte}</dd></div>)}
        </dl>
      </section>

      <section>
        <h2>Venir à la messe</h2>
        <TableauMesses messes={messesDe(cathedrale)} />
      </section>

      <section>
        <h2>Nous trouver</h2>
        <ContactsParoisse paroisse={cathedrale} />
      </section>

      <section>
        <h2>Prendre soin de la cathédrale</h2>
        <p>Elle a plus de cent trente ans. Votre offrande aide à l&apos;entretenir.</p>
        <Link href="/dons" className="bouton">Faire un don</Link>
      </section>
    </Page>
  )
}
